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
              width <= 64_000_000 / height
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
        return try sanitizedHeader(of: data as Data)
    }

    // Work only on Image I/O's freshly encoded, single-image JPEG. Retain its
    // pixel data and colour profile. Drop optional metadata and thumbnail carriers.
    private static func sanitizedHeader(of jpeg: Data) throws -> Data {
        guard jpeg.starts(with: [0xff, 0xd8]) else { throw DiaryError.invalidPhoto }
        var result = Data(jpeg.prefix(2))
        var offset = 2
        while offset + 4 <= jpeg.count {
            guard jpeg[offset] == 0xff else { throw DiaryError.invalidPhoto }
            let marker = jpeg[offset + 1]
            let length = Int(jpeg[offset + 2]) * 256 + Int(jpeg[offset + 3])
            let end = offset + 2 + length
            guard length >= 2, end <= jpeg.count else { throw DiaryError.invalidPhoto }
            if marker == 0xda { // Start of scan in the encoder's baseline JPEG.
                result.append(jpeg[offset...])
                return result
            }
            let payload = jpeg[(offset + 4)..<end]
            let isApplicationMarker = (0xe0...0xef).contains(marker)
            let isICC = marker == 0xe2 && payload.starts(with: "ICC_PROFILE\0".utf8)
            let isAdobeColor = marker == 0xee && payload.count == 12 && payload.starts(with: "Adobe".utf8)
            let isEmptyJFIF = marker == 0xe0 && payload.count == 14 &&
                payload.starts(with: "JFIF\0".utf8) && payload.suffix(2).elementsEqual([0, 0])
            if (!isApplicationMarker && marker != 0xfe) || isICC || isAdobeColor || isEmptyJFIF {
                result.append(jpeg[offset..<end])
            }
            offset = end
        }
        throw DiaryError.invalidPhoto
    }
}
