# Cordova UXCam plugin

## Release Notes ##

See [CHANGELOG.md](CHANGELOG.md) for the full version history.

## Add UXCam plugin

STEP 1: INTEGRATE THE SDK WITH YOUR APP

    cordova plugin add cordova-uxcam

or

    phonegap plugin add cordova-uxcam

To remove the plugin:

    cordova/phonegap plugin remove cordova-uxcam

UXCam android SDK requires AndroidX; add this to your **config.xml** file

    <preference name="AndroidXEnabled" value="true" />

Supported platforms: android, ios

---

## iOS dependency installation (Swift Package Manager)

As of `4.0.0`, the plugin links the native UXCam iOS SDK **only through Swift
Package Manager (SPM)**, from [`uxcam/uxcam-ios`](https://github.com/uxcam/uxcam-ios)
(`3.12.x`). The UXCam iOS SDK needs **iOS 15.0 or above**.

Both hosts build the same [Package.swift](Package.swift): Cordova uses its
`cordova-uxcam` product and Capacitor uses its `CordovaUxcam` product. You do not
edit a `Podfile` or add the package in Xcode yourself.

### Cordova

Requires **cordova-ios 8.0.0 or newer** (the first version that builds plugins as
Swift packages). Older cordova-ios versions skip the plugin on iOS.

    cordova platform add ios@latest
    cordova plugin add cordova-uxcam

The plugin sets the iOS deployment target to `15.0`. If your **config.xml** sets its
own `deployment-target`, it takes precedence, so make sure it is `15.0` or higher:

    <preference name="deployment-target" value="15.0" />

### Capacitor

Requires a **Capacitor 6 or newer** app whose iOS project uses SPM (it has an
`ios/App/CapApp-SPM` package and no `Podfile`). `npx cap sync ios` adds the
`CordovaUxcam` package from `node_modules/cordova-uxcam` and pulls in the UXCam SDK:

    npm install cordova-uxcam
    npx cap sync ios

To move an existing CocoaPods-based Capacitor app to SPM:

- **Capacitor 7 and above:** run `npx cap spm-migration-assistant`.
- **Capacitor 6:** SPM is experimental and has no migration assistant. Recreate the
  iOS project with `npx cap add ios --packagemanager SPM` (back up any native changes
  in `ios/` first).

New projects can start on SPM with `npx cap add ios --packagemanager SPM`.

> The Capacitor plugin registers itself under SPM through `CAPBridgedPlugin`
> (see [src/ios/UXCamPlugin.swift](src/ios/UXCamPlugin.swift)), so no Objective-C
> registration file is needed.

### CocoaPods support removed

`4.0.0` removes CocoaPods support: the plugin no longer ships a podspec or a
`<podspec>` entry in `plugin.xml`, and does not depend on the `UXCam` pod.
**`3.8.5` is the last version that uses CocoaPods.** If you cannot move to
cordova-ios 8 or to an SPM-based Capacitor project yet, stay on `3.8.5`:

    cordova plugin add cordova-uxcam@3.8.5
    # or, for Capacitor
    npm install cordova-uxcam@3.8.5

When upgrading from `3.x` to `4.0.0`:

1. **Cordova:** upgrade to cordova-ios 8 or newer (`cordova platform rm ios` then
   `cordova platform add ios@latest`), and check that `deployment-target` in
   **config.xml** is `15.0` or higher if you set one.
2. **Capacitor:** make sure the iOS project uses SPM (see above), then run
   `npx cap sync ios`.
3. If your app declares `pod 'UXCam'` itself (for example in a custom `Podfile`),
   remove it. Otherwise UXCam is linked twice.

> **Note (non-Capacitor / native iOS only):** if you are integrating this package into
> a plain native iOS app — *not* a Capacitor app — you can add it through Xcode
> (File ▸ Add Package Dependencies…) using `https://github.com/uxcam/cordova-uxcam.git`
> and the `CordovaUxcam` product. Do **not** do this in a Capacitor app: `npx cap sync`
> already adds the package from `node_modules`, and a second (remote) reference creates
> a duplicate `CordovaUxcam` package that fails to build.

---

STEP 2: START UXCAM

Call the `startWithConfiguration` method when `deviceready` has fired to start the UXCam session:

#### `startWithConfiguration`

Starts the UXCam session
const configuration = {
    userAppKey: 'YOUR API KEY'
}
UXCam.startWithConfiguration(configuration);

Get your app key from the dashboard at www.uxcam.com

---

### Documentation

For other API calls see https://help.uxcam.com/hc/en-us/articles/360022226651-Tailor-For-Success

---

## Notes on Building a Plugin

To publish the project when you are happy with it: npm publish 'DIRECTORY NAME'

See also the helpful information
at: https://cordova.apache.org/announcements/2015/04/21/plugins-release-and-move-to-npm.html

