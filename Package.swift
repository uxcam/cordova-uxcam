// swift-tools-version: 5.9

import PackageDescription

// The UXCam iOS SDK is linked only through Swift Package Manager (uxcam-ios).
// This one manifest serves both hosts:
//   - Capacitor uses the "CordovaUxcam" product (UXCamPlugin.swift).
//   - Cordova (cordova-ios 8+) uses the "cordova-uxcam" product (CDVUXCam.m);
//     cordova-ios looks the product up by the plugin id.
let package = Package(
    name: "CordovaUxcam",
    platforms: [.iOS(.v15)],
    products: [
        .library(
            name: "CordovaUxcam",
            targets: ["UXCamPlugin"]
        ),
        .library(
            name: "cordova-uxcam",
            targets: ["CDVUXCam"]
        )
    ],
    dependencies: [
        .package(url: "https://github.com/ionic-team/capacitor-swift-pm.git", "6.0.0"..<"9.0.0"),
        .package(url: "https://github.com/apache/cordova-ios.git", from: "8.0.0"),
        .package(url: "https://github.com/uxcam/uxcam-ios.git", .upToNextMinor(from: "3.12.0"))
    ],
    targets: [
        .target(
            name: "UXCamPlugin",
            dependencies: [
                .product(name: "Capacitor", package: "capacitor-swift-pm"),
                .product(name: "UXCam", package: "uxcam-ios")
            ],
            path: "src/ios",
            sources: ["UXCamPlugin.swift"]
        ),
        .target(
            name: "CDVUXCam",
            dependencies: [
                .product(name: "Cordova", package: "cordova-ios"),
                .product(name: "UXCam", package: "uxcam-ios")
            ],
            path: "src/ios",
            sources: ["CDVUXCam.m"],
            publicHeadersPath: "."
        )
    ]
)

// Capacitor and Cordova each vend a target named "Cordova", so only one host's
// dependency may stay in the package graph.
//
// cordova-ios copies this plugin into platforms/ios/packages and rewrites the
// Apache Cordova dependency line above into a local path dependency named
// "cordova-ios" (so keep that dependency on a single line). Capacitor never
// does that: Capacitor 6-8 leaves the line as is, and Capacitor 9 folds it into
// its own "capacitor-ios" package.
let isCordovaHost = package.dependencies.contains { dependency in
    if case .fileSystem(let name, _) = dependency.kind, name == "cordova-ios" {
        return true
    }
    return false
}

let unusedProduct = isCordovaHost ? "CordovaUxcam" : "cordova-uxcam"
let unusedTarget = isCordovaHost ? "UXCamPlugin" : "CDVUXCam"
let unusedRepository = isCordovaHost ? "ionic-team/capacitor-swift-pm" : "apache/cordova-ios"

package.products.removeAll { $0.name == unusedProduct }
package.targets.removeAll { $0.name == unusedTarget }
package.dependencies.removeAll { dependency in
    if case .sourceControl(_, let location, _) = dependency.kind {
        return location.contains(unusedRepository)
    }
    return false
}
