"use client"; // checks the file size before the upload starts

const MAX_BYTES = 4 * 1024 * 1024; // the server checks this again

export function ImageInput() {
  return (
    <input
      name="image"
      type="file"
      accept="image/jpeg,image/png,image/webp"
      required
      onChange={(event) => {
        const file = event.target.files?.[0];
        // The browser shows this message and does not send the form. An empty text means "valid".
        event.target.setCustomValidity(file && file.size > MAX_BYTES ? "The image can be at most 4 MB" : "");
      }}
      className="input"
    />
  );
}
