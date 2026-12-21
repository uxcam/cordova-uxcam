# Cordova UXCam plugin

## Release Notes ##

Version | Changes
--------|--------
4.0.0   | updated iOS SDK to v3.13.1 and Android SDK to v3.14.0. The iOS SDK is now delivered through Swift Package Manager, CocoaPods is no longer supported.
|       | iOS now requires cordova-ios 8.0.1 or later and a deployment target of iOS 15 or later. See [iOS requirements](#ios-requirements).
|       | The `@capacitor/core` peer dependency is now `>=6.0.0`, the earliest Capacitor this version works with. An app on an earlier Capacitor stays on 3.8.6.
|       | The numbers behind `UXCamOcclusionType` now match what the plugin reads: `OccludeAllTextFields = 1`, `Overlay = 2`, `Blur = 3`, `AITextOcclusion = 4`. `Blur` and `OccludeAllTextFields` have swapped, so an app that uses either name now gets the occlusion the name says; an app that passes the numbers sees no change. `AITextOcclusion` now takes effect on iOS as well as Android.
|       | On Android, `enableNetworkLogging` in the configuration given to `startWithConfiguration` is now passed to the UXCam SDK, as it already is on iOS. Before, Android ignored it, so network logging could not be turned off there. When the option is left out, the SDK default applies.
|       | `startWithConfiguration` and `startWithKey` called while a session is recording now return that session's URL and start nothing. Before, the call never returned on Android and failed with an error on iOS.
|       | On iOS, `applyOcclusion` now covers only the screens listed in `screens`, as it already does on Android. Before, iOS ignored the list and covered every screen. An occlusion with `excludeMentionedScreens: true` still covers every screen on iOS when it is applied with `applyOcclusion`.
3.8.6   | updated iOS SDK to v3.12.0 and Android SDK to v3.13.0.
|        | This is the last version you can pull via CocoaPods. Moving forward, all iOS SDK updates will be delivered exclusively via SPM.
3.8.5   | updated iOS SDK to v3.11.1 and Android SDK to v3.11.2. 
|       | Added `optIntoVideoRecordings`, `optOutOfVideoRecordings`, `optInVideoRecordingStatus`. `optIntoSchematicRecordings`, `optOutOfSchematicRecordings`, `optInSchematicRecordingStatus` are deprecated and should be replaced with the new video recording APIs (Schematic Recording is controlled from dashboard only).
3.8.4   | updated iOS SDK to v3.10.2 and Android SDK to v3.10.9
3.8.3   | updated iOS SDK to v3.9.0 and Android SDK to v3.10.7
3.8.2   | iOS and Android versions updated to v3.7.11 and v3.8.14 respectively
3.8.1   | iOS and Android versions updated to v3.7.10 and v3.8.13 respectively
3.8.0   | Added support for capacitor 6+, iOS and Android versions updated to v3.7.9 and v3.8.12 respectively
3.7.0   | iOS SDK updated to v3.7.1 and Android SDK updated to v3.7.1
3.6.6   | iOS SDK updated to v3.6.26 and Android SDK updated to v3.6.44
3.6.5   | iOS SDK updated to v3.6.23 and Android SDK updated to v3.6.39
3.6.4   | iOS SDK updated to v3.6.19 and Android SDK updated to v3.6.34
3.6.3   | iOS SDK updated to v3.6.14 and Android SDK updated to v3.6.24
3.6.2   | iOS SDK updated to v3.6.4 and Android SDK updated to v3.6.16
3.6.1   | iOS SDK updated to v3.6.4
3.6.0   | iOS SDK updated to v3.6.2 & Android SDK updated to v3.6.4
3.5.2   | UXCam session URL is returned after successful start on Android platform (Already available on iOS)
|       | Fixed issue related to occlusion flickering on custom webview (iOS)
|       | Fixed textfields not occluding properly (iOS)
|       | Fixed memory level crash issue while recording video (iOS)
|       | Updated Android SDK to 3.5.2 and iOS SDK to 3.5.1
3.5.1   | iOS SDK updated to v3.4.3 & Android SDK updated to v3.4.4
3.4.3	| iOS SDK updated to v3.3.9 & Android SDK updated to v3.3.7
3.4.2	| iOS SDK updated to v3.3.3 & fix for ionic capacitor build issue.
3.4.1	| iOS SDK updated to v3.3.1 & Android SDK updated to v3.3.5
3.4.0	| iOS SDK updated to v3.3.0, android SDK updated to 3.3.4, added setPushNotificationToken, reportBugEvent API.
3.3.1	| iOS SDK updated to v3.2.6, fixed a problem with occludeAllTextViews call for iOS.
3.3.0	| iOS SDK updated to v3.2.4 and Android SDK to 3.3.0. Callback added in startWithKey after verfication complete, returns session url.
|       | Missing setUserProperty method added in ios wrapper
3.2.2	| Version bump to work around some publishing issues - same code as 3.2.1
3.2.1	| iOS SDK updated to v3.1.15 and Android SDK to 3.2.0. iOS occludeSensitiveViews functionality added for Cordova UIWebView & WKWebView (BETA)
3.1.2	| SDK updated to use Android v3.1.11 and iOS v3.1.9.
3.1.1	| SDK updated to use Android v3.1.8 and iOS v3.1.6. optIn, optOut, optStatus are deprecated and should be replaced with optInOverall, optOutOverall, optInOverallStatus.
3.1.0	| SDK updated to use Android v3.1.4 and iOS v3.1.3
3.0.0	| SDK updated to use Android v3.0.1 and iOS v3.0.3, SDK updated to use v3 beta version with all new APIs
2.3.7	| Updating Android and iOS SDKs to latest versions (MAR 2018)
2.3.6	| Updating Android SDK to latest versions (JAN 2017). setAutomaticScreenNameTagging API typo bug fixed
2.3.4	| Updating Android and iOS SDKs to latest versions (Nov 2016).
|       | Adds setAutomaticScreenNameTagging(bool enable) for iOS (does nothing on Android so far). Default is enabled.
2.3.3	| Updating Android and iOS SDKs to latest versions (Sep 2016)
2.3.2	| Updating Android and iOS SDKs to latest versions (Jul 2016)
2.3.1	| Updating README to reflect change in name with the new plugin registry
2.3.0	| Updated to iOS SDK 2.5.0 and Android SDK 2.1.9
2.2.1	| Moving to the new 'npm' plugin publishing system
2.2.0	| Updating to iOS SDK 2.1.0 - adds occludeSensitiveScreen and startWithKeyAndAppVariant methods
2.1.6	| Updating to Android SDK 2.0.4 fixing an issue on Android OS 5.0+
2.1.5	| Updating to iOS SDK 2.0.4 which fixes a bug with uploading icon images
2.1.4   | Updating to iOS SDK 2.0.2 which improves version reporting to the server
2.1.3   | Fixing some publishing problems with both SDKs
2.1.0   | Changes the startup call from startApplicationWithKey to startWithKey for consistency with native SDKs
2.0.1   | Native SDKs updated to versions 2.0.1 to fix some problems
2.0.0	| First full release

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

#### iOS requirements

Since 4.0.0 the plugin uses Swift Package Manager on iOS. CocoaPods is not needed.

**Cordova:** use cordova-ios 8.0.1 or later and set the deployment target in your **config.xml** file

    <platform name="ios">
        <preference name="deployment-target" value="15.0" />
    </platform>

**Capacitor:** use Capacitor 6 or later in an iOS project that uses Swift Package Manager, with a deployment target of iOS 15 or later.

If your app is on an earlier cordova-ios, or on Capacitor with CocoaPods, stay on 3.8.6:

    cordova plugin add cordova-uxcam@3.8.6

or

    npm install cordova-uxcam@3.8.6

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

