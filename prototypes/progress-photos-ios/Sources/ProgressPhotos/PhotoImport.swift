import Foundation
import CoreGraphics
import ImageIO
import UniformTypeIdentifiers

enum PhotoImport {
    static let maxInput = 24 * 1024 * 1024
    static let maxJPEG = 3 * 1024 * 1024

    static func boundedRead(_ url: URL, limit: Int) throws -> Data {
        guard url.isFileURL,
              try url.resourceValues(forKeys: [.isRegularFileKey]).isRegularFile == true
        else { throw DiaryError.invalidPhoto }
        let file = try FileHandle(forReadingFrom: url)
        defer { try? file.close() }
        var result = Data()
        while let chunk = try file.read(upToCount: min(65536, limit + 1 - result.count)),
              !chunk.isEmpty {
            result.append(chunk)
            guard result.count <= limit else { throw DiaryError.tooLarge }
        }
        return result
    }

    static func jpeg(from bytes: Data) throws -> Data {
        let options = [kCGImageSourceShouldCache: false] as CFDictionary
        guard bytes.count <= maxInput else { throw DiaryError.tooLarge }
        guard let source = CGImageSourceCreateWithData(bytes as CFData, options),
              CGImageSourceGetCount(source) == 1,
              let type = CGImageSourceGetType(source),
              [UTType.jpeg.identifier, UTType.png.identifier, UTType.heic.identifier].contains(type as String),
              let props = CGImageSourceCopyPropertiesAtIndex(source, 0, options) as? [CFString: Any],
              let width = props[kCGImagePropertyPixelWidth] as? Int,
              let height = props[kCGImagePropertyPixelHeight] as? Int,
              width > 0, height > 0, width <= 32768, height <= 32768,
              width <= 48_000_000 / height
        else { throw DiaryError.invalidPhoto }
        let thumbnail: [CFString: Any] = [
            kCGImageSourceCreateThumbnailFromImageAlways: true,
            kCGImageSourceCreateThumbnailWithTransform: true,
            kCGImageSourceThumbnailMaxPixelSize: 2048
        ]
        guard let image = CGImageSourceCreateThumbnailAtIndex(source, 0, thumbnail as CFDictionary),
              let space = CGColorSpace(name: CGColorSpace.sRGB),
              let canvas = CGContext(data: nil, width: image.width, height: image.height,
                                     bitsPerComponent: 8, bytesPerRow: 0, space: space,
                                     bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)
        else { throw DiaryError.invalidPhoto }
        let bounds = CGRect(x: 0, y: 0, width: image.width, height: image.height)
        canvas.setFillColor(gray: 1, alpha: 1)
        canvas.fill(bounds)
        canvas.draw(image, in: bounds)
        let data = NSMutableData()
        guard let clean = canvas.makeImage(),
              let output = CGImageDestinationCreateWithData(data, UTType.jpeg.identifier as CFString, 1, nil)
        else { throw DiaryError.invalidPhoto }
        CGImageDestinationAddImage(output, clean, [
            kCGImageDestinationLossyCompressionQuality: 0.82,
            kCGImageDestinationEmbedThumbnail: false
        ] as CFDictionary)
        guard CGImageDestinationFinalize(output) else { throw DiaryError.invalidPhoto }
        guard data.length <= maxJPEG else { throw DiaryError.tooLarge }
        return data as Data
    }
}
