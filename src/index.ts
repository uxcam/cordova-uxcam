import { UXCamOcclusionType } from './definitions';
import type { UXCamPlugin, UXCamConfiguration, UXCamOcclusionConfig } from './definitions';

// Declare window.UXCam for TypeScript
declare global {
  interface Window {
    UXCam: typeof UXCam;
  }
}

declare const module: { exports?: any } | undefined;

// Legacy callback-style API wrapper for backward compatibility
// Two distinct callback types for proper type safety:
// - VoidCallback: for methods that don't return values
// - SuccessCallback<T>: for methods that return values (result is guaranteed)
type VoidCallback = () => void;
type SuccessCallback<T> = (result: T) => void;
type ErrorCallback = (error: string) => void;

type CordovaExec = (
  success: (result?: any) => void,
  error: (err?: any) => void,
  plugin: string,
  method: string,
  args?: any[]
) => void;

type GlobalScope = typeof globalThis & {
  Capacitor?: any;
  cordova?: { exec: CordovaExec };
};

const globalScope: GlobalScope = (typeof globalThis !== 'undefined'
  ? globalThis
  : typeof window !== 'undefined'
    ? window
    : {}) as GlobalScope;

function isCapacitorNative(capacitor: any): boolean {
  if (!capacitor) return false;
  if (typeof capacitor.isNativePlatform === 'function') {
    return capacitor.isNativePlatform();
  }
  const platform = typeof capacitor.getPlatform === 'function'
    ? capacitor.getPlatform()
    : capacitor.platform;
  if (typeof platform === 'string') {
    return platform !== 'web';
  }
  return true;
}

function getCapacitorPlugin(): UXCamPlugin | null {
  const capacitor = globalScope.Capacitor;
  if (!capacitor || !isCapacitorNative(capacitor)) {
    return null;
  }

  if (capacitor.Plugins?.UXCam) {
    return capacitor.Plugins.UXCam as UXCamPlugin;
  }

  if (typeof capacitor.registerPlugin === 'function') {
    const pluginAvailable = typeof capacitor.isPluginAvailable === 'function'
      ? capacitor.isPluginAvailable('UXCam')
      : true;
    if (!pluginAvailable && globalScope.cordova?.exec) {
      return null;
    }
    return capacitor.registerPlugin('UXCam') as UXCamPlugin;
  }

  return null;
}

type Method = keyof UXCamPlugin;
type Options<M extends Method> = Parameters<UXCamPlugin[M]>[0];
type Result<M extends Method> = Awaited<ReturnType<UXCamPlugin[M]>>;

type MethodSpec<M extends Method> = {
  action?: string;
  args?: (options: Options<M>) => unknown[];
} & (Result<M> extends void
  ? { result?: never }
  : {
      result: { key: keyof Result<M> & string; web: Result<M>[keyof Result<M>] };
    });

const METHODS: { [M in Method]: MethodSpec<M> } = {
  startWithConfiguration: { args: options => [options.configuration], result: { key: 'sessionUrl', web: '' } },
  applyOcclusion: { args: options => [options.occlusion] },
  removeOcclusion: { args: options => [options?.occlusion] },
  stopSessionAndUploadData: {},
  allowShortBreakForAnotherApp: { args: options => [options.continueSession] },
  startNewSession: {},
  cancelCurrentSession: {},
  isRecording: { result: { key: 'isRecording', web: false } },
  pauseScreenRecording: {},
  resumeScreenRecording: {},
  pendingUploads: { result: { key: 'count', web: 0 } },
  deletePendingUploads: {},
  pendingSessionCount: { result: { key: 'count', web: 0 } },
  uploadPendingSession: { result: { key: 'success', web: false } },
  occludeAllTextFields: { args: options => [options.occlude] },
  tagScreenName: { args: options => [options.screenName] },
  setUserIdentity: { args: options => [options.identity] },
  setUserProperty: { args: options => [options.key, options.value] },
  logEvent: { args: options => [options.eventName] },
  logEventWithProperties: { args: options => [options.eventName, options.properties] },
  urlForCurrentUser: { result: { key: 'url', web: '' } },
  urlForCurrentSession: { result: { key: 'url', web: '' } },
  optOutOverall: {},
  optOutOfVideoRecordings: {},
  optOutOfSchematicRecordings: {},
  optInOverall: {},
  optIntoVideoRecordings: {},
  optIntoSchematicRecordings: {},
  optInOverallStatus: { result: { key: 'status', web: false } },
  optInVideoRecordingStatus: { result: { key: 'status', web: false } },
  optInSchematicRecordingStatus: { action: 'optInVideoRecordingStatus', result: { key: 'status', web: false } }
};

type AnySpec = { action?: string; args?: (options: any) => unknown[]; result?: { key: string; web: unknown } };
type AnyMethod = (options?: any) => Promise<any>;

function buildAdapter(implement: (name: Method, spec: AnySpec) => AnyMethod): UXCamPlugin {
  const adapter = {} as Record<Method, AnyMethod>;
  for (const name of Object.keys(METHODS) as Method[]) {
    adapter[name] = implement(name, METHODS[name]);
  }
  return adapter;
}

function createCordovaAdapter(exec: CordovaExec): UXCamPlugin {
  const execPromise = (method: string, args: any[] = []): Promise<any> =>
    new Promise((resolve, reject) => {
      exec(
        (result) => resolve(result),
        (error) => {
          const message = typeof error === 'string' ? error : error?.message || `${method} failed`;
          reject(new Error(message));
        },
        'UXCam',
        method,
        args
      );
    });

  return buildAdapter((name, { action = name, args, result }) => async (options?: any) => {
    const value = await execPromise(action, args?.(options));
    if (!result) return undefined;
    return { [result.key]: typeof result.web === 'string' ? value || '' : value };
  });
}

function createWebAdapter(): UXCamPlugin {
  return buildAdapter((name, { result }) => async () => {
    console.warn(`[UXCam] ${name} is not supported on web`);
    return result ? { [result.key]: result.web } : undefined;
  });
}

type PluginKind = 'capacitor' | 'cordova' | 'web';

let cordovaAdapter: UXCamPlugin | null = null;
let cachedPlugin: UXCamPlugin | null = null;
let cachedKind: PluginKind | null = null;
export let UXCamCapacitor: UXCamPlugin | null = getCapacitorPlugin();

async function getPlugin(): Promise<UXCamPlugin> {
  if (cachedPlugin && cachedKind !== 'web') {
    return cachedPlugin;
  }

  if (!UXCamCapacitor) {
    UXCamCapacitor = getCapacitorPlugin();
  }

  if (UXCamCapacitor) {
    cachedPlugin = UXCamCapacitor;
    cachedKind = 'capacitor';
    return cachedPlugin;
  }

  if (globalScope.cordova?.exec) {
    if (!cordovaAdapter) {
      cordovaAdapter = createCordovaAdapter(globalScope.cordova.exec);
    }
    cachedPlugin = cordovaAdapter;
    cachedKind = 'cordova';
    return cachedPlugin;
  }

  if (!cachedPlugin || cachedKind !== 'web') {
    cachedPlugin = createWebAdapter();
    cachedKind = 'web';
  }

  return cachedPlugin;
}

function handlePromise<T, R = T>(
  promise: Promise<T>,
  successCallback?: SuccessCallback<R>,
  errorCallback?: ErrorCallback,
  mapResult?: (value: T) => R
): Promise<T> | void {
  if (successCallback || errorCallback) {
    promise
      .then(result => successCallback?.(mapResult ? mapResult(result) : (result as unknown as R)))
      .catch(error => errorCallback?.(error?.message || error));
    return;
  }
  return promise;
}

const deprecationWarned = new Set<string>();

function warnDeprecated(method: string, replacement: string) {
  if (deprecationWarned.has(method)) return;
  deprecationWarned.add(method);
  console.warn(
    `[UXCam] ${method} is deprecated and will be removed in a future release. ` +
    `Use ${replacement} instead. Note: Schematic Recording is controlled from dashboard only.`
  );
}

// Export types
export * from './definitions';

/**
 * UXCam wrapper that provides both Capacitor (Promise-based) and
 * legacy Cordova (callback-based) APIs
 */
export const UXCam = {
  startWithConfiguration: function(
    configuration: UXCamConfiguration,
    successCallback?: SuccessCallback<string>,
    errorCallback?: ErrorCallback
  ) {
    const promise = getPlugin().then(plugin => plugin.startWithConfiguration({ configuration }));
    return handlePromise(promise, successCallback, errorCallback, result => result.sessionUrl);
  },

  applyOcclusion: function(
    occlusion: UXCamOcclusionConfig,
    successCallback?: VoidCallback,
    errorCallback?: ErrorCallback
  ) {
    const promise = getPlugin().then(plugin => plugin.applyOcclusion({ occlusion }));
    return handlePromise(promise, successCallback, errorCallback);
  },

  removeOcclusion: function(
    occlusion?: UXCamOcclusionConfig,
    successCallback?: VoidCallback,
    errorCallback?: ErrorCallback
  ) {
    const promise = getPlugin().then(plugin => plugin.removeOcclusion(occlusion ? { occlusion } : undefined));
    return handlePromise(promise, successCallback, errorCallback);
  },

  stopSessionAndUploadData: function(
    successCallback?: VoidCallback,
    errorCallback?: ErrorCallback
  ) {
    const promise = getPlugin().then(plugin => plugin.stopSessionAndUploadData());
    return handlePromise(promise, successCallback, errorCallback);
  },

  startNewSession: function(
    successCallback?: VoidCallback,
    errorCallback?: ErrorCallback
  ) {
    const promise = getPlugin().then(plugin => plugin.startNewSession());
    return handlePromise(promise, successCallback, errorCallback);
  },

  cancelCurrentSession: function(
    successCallback?: VoidCallback,
    errorCallback?: ErrorCallback
  ) {
    const promise = getPlugin().then(plugin => plugin.cancelCurrentSession());
    return handlePromise(promise, successCallback, errorCallback);
  },

  isRecording: function(
    successCallback?: SuccessCallback<boolean>,
    errorCallback?: ErrorCallback
  ) {
    const promise = getPlugin().then(plugin => plugin.isRecording());
    return handlePromise(promise, successCallback, errorCallback, result => result.isRecording);
  },

  pauseScreenRecording: function(
    successCallback?: VoidCallback,
    errorCallback?: ErrorCallback
  ) {
    const promise = getPlugin().then(plugin => plugin.pauseScreenRecording());
    return handlePromise(promise, successCallback, errorCallback);
  },

  resumeScreenRecording: function(
    successCallback?: VoidCallback,
    errorCallback?: ErrorCallback
  ) {
    const promise = getPlugin().then(plugin => plugin.resumeScreenRecording());
    return handlePromise(promise, successCallback, errorCallback);
  },

  allowShortBreakForAnotherApp: function(
    continueSession: boolean,
    successCallback?: VoidCallback,
    errorCallback?: ErrorCallback
  ) {
    const promise = getPlugin().then(plugin => plugin.allowShortBreakForAnotherApp({ continueSession }));
    return handlePromise(promise, successCallback, errorCallback);
  },

  pendingUploads: function(
    successCallback?: SuccessCallback<number>,
    errorCallback?: ErrorCallback
  ) {
    const promise = getPlugin().then(plugin => plugin.pendingUploads());
    return handlePromise(promise, successCallback, errorCallback, result => result.count);
  },

  deletePendingUploads: function(
    successCallback?: VoidCallback,
    errorCallback?: ErrorCallback
  ) {
    const promise = getPlugin().then(plugin => plugin.deletePendingUploads());
    return handlePromise(promise, successCallback, errorCallback);
  },

  pendingSessionCount: function(
    successCallback?: SuccessCallback<number>,
    errorCallback?: ErrorCallback
  ) {
    const promise = getPlugin().then(plugin => plugin.pendingSessionCount());
    return handlePromise(promise, successCallback, errorCallback, result => result.count);
  },

  uploadPendingSession: function(
    successCallback?: SuccessCallback<boolean>,
    errorCallback?: ErrorCallback
  ) {
    const promise = getPlugin().then(plugin => plugin.uploadPendingSession());
    return handlePromise(promise, successCallback, errorCallback, result => result.success);
  },

  occludeAllTextFields: function(
    occlude: boolean,
    successCallback?: VoidCallback,
    errorCallback?: ErrorCallback
  ) {
    const promise = getPlugin().then(plugin => plugin.occludeAllTextFields({ occlude }));
    return handlePromise(promise, successCallback, errorCallback);
  },

  // Alias for occludeAllTextFields
  occludeAllTextView: function(
    occlude: boolean,
    successCallback?: VoidCallback,
    errorCallback?: ErrorCallback
  ) {
    return this.occludeAllTextFields(occlude, successCallback, errorCallback);
  },

  tagScreenName: function(
    screenName: string,
    successCallback?: VoidCallback,
    errorCallback?: ErrorCallback
  ) {
    const promise = getPlugin().then(plugin => plugin.tagScreenName({ screenName }));
    return handlePromise(promise, successCallback, errorCallback);
  },

  setUserIdentity: function(
    identity: string,
    successCallback?: VoidCallback,
    errorCallback?: ErrorCallback
  ) {
    const promise = getPlugin().then(plugin => plugin.setUserIdentity({ identity }));
    return handlePromise(promise, successCallback, errorCallback);
  },

  setUserProperty: function(
    key: string,
    value: string | number,
    successCallback?: VoidCallback,
    errorCallback?: ErrorCallback
  ) {
    const promise = typeof value === 'string' || typeof value === 'number'
      ? getPlugin().then(plugin => plugin.setUserProperty({ key, value: String(value) }))
      : Promise.reject(new Error('User property value must be a string or a number'));
    return handlePromise(promise, successCallback, errorCallback);
  },

  logEvent: function(
    eventName: string,
    successCallback?: VoidCallback,
    errorCallback?: ErrorCallback
  ) {
    const promise = getPlugin().then(plugin => plugin.logEvent({ eventName }));
    return handlePromise(promise, successCallback, errorCallback);
  },

  logEventWithProperties: function(
    eventName: string,
    properties: Record<string, any>,
    successCallback?: VoidCallback,
    errorCallback?: ErrorCallback
  ) {
    const promise = getPlugin().then(plugin => plugin.logEventWithProperties({ eventName, properties }));
    return handlePromise(promise, successCallback, errorCallback);
  },

  urlForCurrentUser: function(
    successCallback?: SuccessCallback<string>,
    errorCallback?: ErrorCallback
  ) {
    const promise = getPlugin().then(plugin => plugin.urlForCurrentUser());
    return handlePromise(promise, successCallback, errorCallback, result => result.url);
  },

  urlForCurrentSession: function(
    successCallback?: SuccessCallback<string>,
    errorCallback?: ErrorCallback
  ) {
    const promise = getPlugin().then(plugin => plugin.urlForCurrentSession());
    return handlePromise(promise, successCallback, errorCallback, result => result.url);
  },

  optOutOverall: function(
    successCallback?: VoidCallback,
    errorCallback?: ErrorCallback
  ) {
    const promise = getPlugin().then(plugin => plugin.optOutOverall());
    return handlePromise(promise, successCallback, errorCallback);
  },

  optOutOfVideoRecordings: function(
    successCallback?: VoidCallback,
    errorCallback?: ErrorCallback
  ) {
    const promise = getPlugin().then(plugin => plugin.optOutOfVideoRecordings());
    return handlePromise(promise, successCallback, errorCallback);
  },

  /**
   * @deprecated Use optOutOfVideoRecordings instead. Note: Schematic Recording is controlled from dashboard only.
   */
  optOutOfSchematicRecordings: function(
    successCallback?: VoidCallback,
    errorCallback?: ErrorCallback
  ) {
    warnDeprecated('optOutOfSchematicRecordings', 'optOutOfVideoRecordings');
    return this.optOutOfVideoRecordings(successCallback, errorCallback);
  },

  optInOverall: function(
    successCallback?: VoidCallback,
    errorCallback?: ErrorCallback
  ) {
    const promise = getPlugin().then(plugin => plugin.optInOverall());
    return handlePromise(promise, successCallback, errorCallback);
  },

  optIntoVideoRecordings: function(
    successCallback?: VoidCallback,
    errorCallback?: ErrorCallback
  ) {
    const promise = getPlugin().then(plugin => plugin.optIntoVideoRecordings());
    return handlePromise(promise, successCallback, errorCallback);
  },

  /**
   * @deprecated Use optIntoVideoRecordings instead. Note: Schematic Recording is controlled from dashboard only.
   */
  optIntoSchematicRecordings: function(
    successCallback?: VoidCallback,
    errorCallback?: ErrorCallback
  ) {
    warnDeprecated('optIntoSchematicRecordings', 'optIntoVideoRecordings');
    return this.optIntoVideoRecordings(successCallback, errorCallback);
  },

  optInOverallStatus: function(
    successCallback?: SuccessCallback<boolean>,
    errorCallback?: ErrorCallback
  ) {
    const promise = getPlugin().then(plugin => plugin.optInOverallStatus());
    return handlePromise(promise, successCallback, errorCallback, result => result.status);
  },

  optInVideoRecordingStatus: function(
    successCallback?: SuccessCallback<boolean>,
    errorCallback?: ErrorCallback
  ) {
    const promise = getPlugin().then(plugin => plugin.optInVideoRecordingStatus());
    return handlePromise(promise, successCallback, errorCallback, result => result.status);
  },

  /**
   * @deprecated Use optInVideoRecordingStatus instead. Note: Schematic Recording is controlled from dashboard only.
   */
  optInSchematicRecordingStatus: function(
    successCallback?: SuccessCallback<boolean>,
    errorCallback?: ErrorCallback
  ) {
    warnDeprecated('optInSchematicRecordingStatus', 'optInVideoRecordingStatus');
    return this.optInVideoRecordingStatus(successCallback, errorCallback);
  },

  // Legacy aliases
  startWithKey: function(
    appKey: string,
    successCallback?: SuccessCallback<string>,
    errorCallback?: ErrorCallback
  ) {
    return this.startWithConfiguration({ userAppKey: appKey }, successCallback, errorCallback);
  },

  stopApplicationAndUploadData: function(
    successCallback?: VoidCallback,
    errorCallback?: ErrorCallback
  ) {
    return this.stopSessionAndUploadData(successCallback, errorCallback);
  },

  resumeShortBreakForAnotherApp: function(
    successCallback?: VoidCallback,
    errorCallback?: ErrorCallback
  ) {
    return this.allowShortBreakForAnotherApp(false, successCallback, errorCallback);
  },
};

// Default export
export default UXCam;

// Set window.UXCam for backward compatibility with Cordova-style usage
if (typeof globalScope !== 'undefined') {
  (globalScope as any).UXCam = UXCam;
}

// Ensure Cordova clobbers receive the UXCam object as the module export.
if (typeof module !== 'undefined' && module.exports) {
  module.exports = UXCam;
  module.exports.UXCam = UXCam;
  module.exports.UXCamCapacitor = UXCamCapacitor;
  module.exports.UXCamOcclusionType = UXCamOcclusionType;
  module.exports.default = UXCam;
}
