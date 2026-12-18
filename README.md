# Redmark Forge Sandbox

A set of small browser tools for steganography, cryptography, file forensics, encoding and signals. Some are useful and some are just experiments. Each tool is its own HTML page, and everything runs in the tab. There's no backend and nothing gets uploaded.

Live: https://theraghavraman.github.io/sandbox/

## The tools

- Steganography Studio (`index.html`): PNG LSB hiding, with an optional key and AES-GCM. Also appended payloads, zero-width and variation-selector text, an LSB analyser (bit planes, RS and chi-square tests), WAV LSB, a hidden-data hunter, Shamir secret sharing and visible watermarks.
- Secure file share (inside the studio above): encrypts any file into a `.rfsafe` package (AES-GCM, PBKDF2). See below.
- Cryptography Lab: AES, PBKDF2/HKDF/scrypt, RSA/ECDSA/Ed25519, hashes, TOTP, JWT and X.509 inspectors, plus classical ciphers.
- Digital Forensics: file signatures, entropy, hashes, a hex viewer, strings, file carving and IOC extraction.
- Image Forensics: error-level analysis, a noise map, copy-move detection, SSIM/PSNR.
- File Format Explorer: decoders for PNG, JPEG, GIF, ZIP, PDF, WAV, MP4, ELF, PE and SQLite.
- Protocol & Packet Lab: reads PCAP/PCAPNG, dissects packets, follows TCP streams.
- Error Correction: Hamming, Reed–Solomon, convolutional/Viterbi, with noise simulation.
- Smaller studios for entropy, audio signals, visual encoding (QR, barcodes), binary diffs, data sonification and robustness testing.
- RedmarkShare: peer-to-peer file sharing over WebTorrent, with a magnet link and QR code.
- OSINT, web scraping, Open Library and Open Source Locator studios. These call public APIs (GitHub, Hugging Face, Zenodo, OpenAlex, Open Library) straight from your browser.
- An OPS research lab, plus short Big Five, MBTI-style and DISC questionnaires. These are for fun and learning only. They aren't validated tests.

## Sharing an encrypted file

1. Open **Secure file share**, pick a file, set a passphrase, then **Encrypt complete file**.
2. Upload the `.rfsafe` file yourself to Drive, Dropbox, WeTransfer or similar.
3. Send the link one way and the passphrase another way.

To open it, load the `.rfsafe` file in the same tool and decrypt. If you lose the passphrase, the file is gone.

There's also **Social Signal**, an experiment that hides a short message in an image's DCT blocks so it might survive being posted on Instagram. I haven't checked it against Instagram's real output, so don't count on it.

## Running locally

```bash
git clone https://github.com/theraghavraman/sandbox.git
python3 -m http.server 8000 --directory sandbox
```

Open http://localhost:8000. Serve it instead of double-clicking the file, because Web Crypto and the clipboard only work on HTTPS or localhost. Pushing to `main` deploys it to Pages through GitHub Actions.

## Adding a page

All 22 independent destinations share one top bar and sidebar. `tools/apply-shell.mjs` lists them and writes that shared header, sidebar and `<head>` block into every page, so don't edit those parts by hand. To add a page, create the HTML with a `<body>` and one `<main>`, add a line to `DESTINATIONS` in `tools/apply-shell.mjs`, and run `node tools/apply-shell.mjs`. `node tests/site-shell-check.mjs` runs in CI and fails if a page drifts from the shared shell or isn't in the list.

## Things to know

- Hiding data isn't the same as encrypting it. Turn on encryption if it matters.
- LSB and zero-width tricks break as soon as a site resizes or recompresses the file.
- The forensics and steganalysis results are hints, not proof.
- RedmarkShare needs the sender's tab to stay open. It loads WebTorrent from a CDN and hasn't been tested on really big files.
- Case notes in the OSINT and OPS tools are saved in localStorage, unencrypted.
- Only use this on files you own or are allowed to change.

Each studio is self-contained. Changing one page shouldn't affect the others.
