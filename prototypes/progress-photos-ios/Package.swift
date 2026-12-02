// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "ProgressPhotos",
    platforms: [.iOS(.v16)],
    products: [.library(name: "ProgressPhotos", targets: ["ProgressPhotos"])],
    targets: [
        .target(name: "ProgressPhotos"),
        .testTarget(name: "ProgressPhotosTests", dependencies: ["ProgressPhotos"])
    ]
)
