/**
 * ZATCA (Fatoora Phase 1) QR Code Helper
 * Compiles Seller Name, VAT Number, Timestamp, Total, and VAT Amount
 * into a Tag-Length-Value (TLV) structure and encodes it in Base64.
 */

export function generateZatcaTlvBase64(
  sellerName: string,
  vatNumber: string,
  timestamp: string, // format: YYYY-MM-DDTHH:MM:SSZ
  totalWithVat: number,
  vatAmount: number
): string {
  try {
    const encoder = new TextEncoder();

    const getTlvPart = (tag: number, value: string): Uint8Array => {
      const valueBytes = encoder.encode(value);
      const tagByte = tag;
      const lengthByte = valueBytes.length;
      
      const part = new Uint8Array(2 + valueBytes.length);
      part[0] = tagByte;
      part[1] = lengthByte;
      part.set(valueBytes, 2);
      
      return part;
    };

    // Formatted strings as required by ZATCA (e.g. "1500.00" for decimals)
    const formattedTotal = totalWithVat.toFixed(2);
    const formattedVat = vatAmount.toFixed(2);

    const part1 = getTlvPart(1, sellerName);
    const part2 = getTlvPart(2, vatNumber);
    const part3 = getTlvPart(3, timestamp);
    const part4 = getTlvPart(4, formattedTotal);
    const part5 = getTlvPart(5, formattedVat);

    // Combine all parts
    const totalLength = part1.length + part2.length + part3.length + part4.length + part5.length;
    const combinedBytes = new Uint8Array(totalLength);
    
    let offset = 0;
    combinedBytes.set(part1, offset); offset += part1.length;
    combinedBytes.set(part2, offset); offset += part2.length;
    combinedBytes.set(part3, offset); offset += part3.length;
    combinedBytes.set(part4, offset); offset += part4.length;
    combinedBytes.set(part5, offset);

    // Encode to base64
    let binary = "";
    const len = combinedBytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(combinedBytes[i]);
    }
    return btoa(binary);
  } catch (error) {
    console.error("Error generating ZATCA TLV Base64:", error);
    return "";
  }
}

/**
 * Returns a URL for the QR Code image of the ZATCA compliant invoice
 */
export function getZatcaQrImageUrl(
  sellerName: string,
  vatNumber: string,
  timestamp: string,
  totalWithVat: number,
  vatAmount: number
): string {
  const base64Tlv = generateZatcaTlvBase64(sellerName, vatNumber, timestamp, totalWithVat, vatAmount);
  // Using a secure public QR Code generator API with URL-encoded Base64 string
  return `https://api.qrserver.com/v1/create-qr-code/?size=150x150&margin=4&data=${encodeURIComponent(base64Tlv)}`;
}
