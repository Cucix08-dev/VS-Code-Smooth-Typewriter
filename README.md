# Smooth TypeWriter ✨

Transform your coding experience with a clean, glowing cursor, smooth typing animations, and distraction-free typewriter scrolling for Visual Studio Code.

## Features

- **Customizable Cursor Glow:** Add a soft static or pulsing neon aura around your cursor.
- **Dual Color Control:** Set independent colors for the inner cursor core and the outer glow effect.
- **Smooth Caret Movement:** Fluid cursor transitions and customizable thickness/shape (`line`, `block`, `underline`).
- **Typewriter Center Mode:** Automatically keeps the active line centered vertically on your screen as you write.

## Installation (via `.vsix`)

1. Download the latest `.vsix` file (e.g., `vs-code-smooth-typewriter-0.0.1.vsix`) from the [Releases](../../releases) page.
2. Open **Visual Studio Code**.
3. Go to the **Extensions** view (`Ctrl + Shift + X` on Windows/Linux, `Cmd + Shift + X` on macOS).
4. Click the **`...` (Views and More Actions)** menu in the top-right corner of the Extensions sidebar.
5. Select **Install from VSIX...** and choose the downloaded `.vsix` file.
6. Reload VS Code when prompted.

### Alternative: Install via Terminal
You can also install the `.vsix` package directly from your terminal:

```bash
code --install-extension vs-code-smooth-typewriter-0.0.1.vsix
```

## Extension Settings

Open VS Code Settings (`Ctrl + ,` / `Cmd + ,`) and search for **Smooth TypeWriter** to customize everything:

* `smoothTypewriter.enabled`: Enable or disable the extension effects.
* `smoothTypewriter.cursorColor`: Inner color of the cursor (Hex format, e.g. `#ffffff`).
* `smoothTypewriter.glowColor`: Color of the outer glow aura (Hex format, e.g. `#009dff`).
* `smoothTypewriter.cursorStyle`: Cursor shape (`line`, `block`, or `underline`).
* `smoothTypewriter.cursorWidth`: Width of the cursor in pixels when using `line` style.
* `smoothTypewriter.glowAnimation`: Glow effect mode (`none`, `static`, or `pulse`).
* `smoothTypewriter.glowIntensity`: Glow blur radius in pixels.
* `smoothTypewriter.typewriterCenterMode`: Keep the current line centered while typing.

## Commands

Open the Command Palette (`Ctrl + Shift + P` / `Cmd + Shift + P`):

* `Smooth TypeWriter: Applica/Aggiorna Glow` – Manually apply or refresh the glow stylesheet.
* `Smooth TypeWriter: Rimuovi Glow e Ripristina` – Cleanly remove the custom CSS styles.

## Important Notes

* **Windows Permissions:** To apply the outer glow effect, the extension injects a lightweight CSS snippet into VS Code's workbench stylesheet. On Windows, you may need to run VS Code as **Administrator** once when enabling or updating the glow.
* **VS Code Updates:** Whenever VS Code updates, run `Smooth TypeWriter: Applica/Aggiorna Glow` from the Command Palette to restore the glow effect.
