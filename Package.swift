// swift-tools-version: 5.9

import Foundation
import PackageDescription

let isCordovaApp = FileManager.default.fileExists(
    atPath: Context.packageDirectory + "/../cordova-ios-plugins/Package.swift"
)

let uxcam: Target.Dependency = .product(name: "UXCam", package: "uxcam-ios")

let package = Package(
    name: "CordovaUxcam",
    platforms: [.iOS(.v15)],
    dependencies: [
        .package(url: "https://github.com/uxcam/uxcam-ios.git", .upToNextMinor(from: "3.13.1"))
    ]
)

if isCordovaApp {
    package.products = [.library(name: "cordova-uxcam", targets: ["CDVUXCam"])]
    package.dependencies += [
        .package(name: "cordova-ios", path: "../cordova-ios")
    ]
    package.targets = [
        .target(
            name: "CDVUXCam",
            dependencies: [.product(name: "Cordova", package: "cordova-ios"), uxcam],
            path: "src/ios",
            sources: ["CDVUXCam.m"],
            publicHeadersPath: "."
        )
    ]
} else {
    package.products = [.library(name: "CordovaUxcam", targets: ["UXCamPlugin"])]
    package.dependencies += [
        .package(url: "https://github.com/ionic-team/capacitor-swift-pm.git", "6.0.0"..<"9.0.0")
    ]
    package.targets = [
        .target(
            name: "UXCamPlugin",
            dependencies: [.product(name: "Capacitor", package: "capacitor-swift-pm"), uxcam],
            path: "src/ios",
            sources: ["UXCamPlugin.swift"]
        )
    ]
}
