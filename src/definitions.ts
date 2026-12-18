export interface UXCamConfiguration {
  userAppKey: string;
  enableMultiSessionRecord?: boolean;
  enableCrashHandling?: boolean;
  enableAutomaticScreenNameTagging?: boolean;
  enableAdvancedGestureRecognition?: boolean;
  enableNetworkLogging?: boolean;
  enableIntegrationLogging?: boolean;
  occlusions?: UXCamOcclusionConfig[];
}

export interface UXCamOcclusionConfig {
  type: UXCamOcclusionType;
  screens?: string[];
  excludeMentionedScreens?: boolean;
  name?: string; // For blur type
  blurRadius?: number;
  hideGestures?: boolean;
  color?: number; // For overlay type
  recognitionLanguages?: string[]; // For AI occlusion
}

// The native bridges read these numbers as `type`, and each bridge declares the same four.
// Change them here and in every bridge together.
// 5 is taken: both iOS bridges also read it as AITextOcclusion.
export enum UXCamOcclusionType {
  OccludeAllTextFields = 1,
  Overlay = 2,
  Blur = 3,
  AITextOcclusion = 4
}

export interface UXCamPlugin {
  /**
   * Start UXCam with full configuration
   */
  startWithConfiguration(options: { configuration: UXCamConfiguration }): Promise<{ sessionUrl: string }>;

  /**
   * Apply an occlusion setting
   */
  applyOcclusion(options: { occlusion: UXCamOcclusionConfig }): Promise<void>;

  /**
   * Remove an occlusion setting
   */
  removeOcclusion(options?: { occlusion?: UXCamOcclusionConfig }): Promise<void>;

  /**
   * Stop the current session and upload data
   */
  stopSessionAndUploadData(): Promise<void>;

  /**
   * Allow a short break for another app
   */
  allowShortBreakForAnotherApp(options: { continueSession: boolean }): Promise<void>;

  /**
   * Start a new session
   */
  startNewSession(): Promise<void>;

  /**
   * Cancel the current session
   */
  cancelCurrentSession(): Promise<void>;

  /**
   * Check if recording is in progress
   */
  isRecording(): Promise<{ isRecording: boolean }>;

  /**
   * Pause screen recording
   */
  pauseScreenRecording(): Promise<void>;

  /**
   * Resume screen recording
   */
  resumeScreenRecording(): Promise<void>;

  /**
   * Get pending uploads count
   */
  pendingUploads(): Promise<{ count: number }>;

  /**
   * Delete pending uploads
   */
  deletePendingUploads(): Promise<void>;

  /**
   * Get pending session count
   */
  pendingSessionCount(): Promise<{ count: number }>;

  /**
   * Upload pending sessions
   */
  uploadPendingSession(): Promise<{ success: boolean }>;

  /**
   * Occlude all text fields
   */
  occludeAllTextFields(options: { occlude: boolean }): Promise<void>;

  /**
   * Tag the current screen with a name
   */
  tagScreenName(options: { screenName: string }): Promise<void>;

  /**
   * Set user identity
   */
  setUserIdentity(options: { identity: string }): Promise<void>;

  /**
   * Set a user property
   */
  setUserProperty(options: { key: string; value: string }): Promise<void>;

  /**
   * Log an event
   */
  logEvent(options: { eventName: string }): Promise<void>;

  /**
   * Log an event with properties
   */
  logEventWithProperties(options: { eventName: string; properties: Record<string, any> }): Promise<void>;

  /**
   * Get URL for current user
   */
  urlForCurrentUser(): Promise<{ url: string }>;

  /**
   * Get URL for current session
   */
  urlForCurrentSession(): Promise<{ url: string }>;

  /**
   * Opt out overall
   */
  optOutOverall(): Promise<void>;

  /**
   * Opt out of video recordings
   */
  optOutOfVideoRecordings(): Promise<void>;

  /**
   * Opt out of schematic recordings
   * @deprecated Use optOutOfVideoRecordings instead. Note: Schematic Recording is controlled from dashboard only.
   */
  optOutOfSchematicRecordings(): Promise<void>;

  /**
   * Opt in overall
   */
  optInOverall(): Promise<void>;

  /**
   * Opt into video recordings
   */
  optIntoVideoRecordings(): Promise<void>;

  /**
   * Opt into schematic recordings
   * @deprecated Use optIntoVideoRecordings instead. Note: Schematic Recording is controlled from dashboard only.
   */
  optIntoSchematicRecordings(): Promise<void>;

  /**
   * Get opt-in overall status
   */
  optInOverallStatus(): Promise<{ status: boolean }>;

  /**
   * Get opt-in video recording status
   */
  optInVideoRecordingStatus(): Promise<{ status: boolean }>;

  /**
   * Get opt-in schematic recording status
   * @deprecated Use optInVideoRecordingStatus instead. Note: Schematic Recording is controlled from dashboard only.
   */
  optInSchematicRecordingStatus(): Promise<{ status: boolean }>;
}
