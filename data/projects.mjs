export const projects = [
  {
    name: "desktop-drac",
    url: "https://github.com/xi72yow/desktop-drac",
    featured: true,
    fork: true,
    stack: [
      "TypeScript",
      "SCSS",
      "JavaScript"
    ],
    image: "/images/desktop-drac.webp",
    video: null,
    description: {
      en: "A Linux-specific fork of GitHub Desktop, synchronized with the official upstream repository and adapted for compatibility with a custom Linux distribution.",
      de: "Ein Linux-spezifischer Fork von GitHub Desktop, synchronisiert mit dem offiziellen Upstream-Repository und angepasst für die Kompatibilität mit einer benutzerdefinierten Linux-Distribution."
    }
  },
  {
    name: "klotzkoepfe",
    url: "https://github.com/xi72yow/klotzkoepfe",
    featured: false,
    fork: false,
    stack: [
      "Rust",
      "WGSL",
      "Shell"
    ],
    image: "/images/klotzkoepfe.webp",
    video: "https://github.com/user-attachments/assets/063c8387-0259-4365-8043-831259ed1310",
    description: {
      en: "Klotzkoepfe is a 2D top-down zombie survival shooter for up to two players on a single keyboard, featuring waves of increasingly stronger zombies and unlockable weapons like shotguns, grenades, and mines. Players must coordinate tactics and weapon usage to survive and achieve the highest combo multiplier.",
      de: "Klotzkoepfe ist ein 2D-Top-Down-Zombie-Survival-Shooter für bis zu zwei Spieler an einer Tastatur, bei dem immer stärkere Zombie-Wellen angreifen und Waffen wie Schrotflinten, Granaten und Minen freigeschaltet werden können. Spieler müssen taktisch zusammenarbeiten und Waffen gezielt einsetzen, um zu überleben und den höchsten Combo-Multiplikator zu erreichen."
    }
  },
  {
    name: "ScreenChaser",
    url: "https://github.com/xi72yow/ScreenChaser",
    featured: true,
    fork: false,
    stack: [
      "Rust",
      "TypeScript",
      "JavaScript"
    ],
    image: "/images/ScreenChaser.webp",
    video: "https://user-images.githubusercontent.com/65042627/210893593-29b303a0-6971-4d15-9e41-3c11cf5573cd.mp4",
    description: {
      en: "ScreenChaser is a Rust-based bias lighting daemon for Linux that uses the Wayland XDG Desktop Portal to capture screen content, processes colors with GPU-accelerated wgpu compute shaders, and streams the output to WLED devices via UDP. It includes a webview frontend for LED configuration, device scanning, and live previews, all within a lightweight native binary.",
      de: "ScreenChaser ist ein Bias-Lighting-Daemon für Linux, der in Rust entwickelt wurde. Er nutzt das Wayland XDG Desktop Portal zur Bildschirmaufnahme, verarbeitet Farben mit GPU-beschleunigten wgpu-Compute-Shadern und streamt die Ausgabe per UDP an WLED-Geräte. Eine Webview-Oberfläche ermöglicht die Konfiguration von LEDs, das Scannen von Geräten und Live-Vorschauen, alles in einer schlanken nativen Binärdatei.",
      casual: "ScreenChaser is a Linux app that syncs your screen colors with WLED devices using Rust. It grabs your screen via Wayland, processes the colors on the GPU, and lets you tweak settings or preview the lights through a built-in web interface."
    }
  },
  {
    name: "sei",
    url: "https://github.com/xi72yow/sei",
    featured: true,
    fork: false,
    stack: [
      "Rust",
      "Shell",
      "Dockerfile"
    ],
    image: "/images/sei.webp",
    video: null,
    description: {
      en: "Manages environment variables securely by storing them in GNOME Keyring instead of plaintext .env files. Provides a TUI for editing and a CLI for injecting secrets into applications.",
      de: "Verwaltet Umgebungsvariablen sicher, indem sie im GNOME Keyring statt in Klartext-.env-Dateien gespeichert werden. Bietet eine TUI zum Bearbeiten und eine CLI zum Injizieren von Geheimnissen in Anwendungen."
    }
  },
  {
    name: "blechblender",
    url: "https://github.com/xi72yow/blechblender",
    featured: true,
    fork: false,
    stack: [
      "JavaScript",
      "Python",
      "CSS"
    ],
    image: "/images/blechblender.webp",
    video: null,
    description: {
      en: "A browser-based tool for retouching license plates in photos. Users can mark plate corners and apply effects like black bars, blurs, or realistic dummy plates, all processed locally without uploading images.",
      de: "Ein browserbasiertes Werkzeug zur Nachbearbeitung von Kfz-Kennzeichen in Fotos. Benutzer können die Ecken eines Kennzeichens markieren und Effekte wie schwarze Balken, Unschärfe oder realistische Dummy-Kennzeichen anwenden, alles lokal ohne Hochladen von Bildern.",
      casual: "This is a web app where you can edit license plates in photos. Just mark the plate corners and choose between black bars, blurs, or a realistic fake plate—all done right in your browser, no uploads needed."
    }
  },
  {
    name: "input-remapper-rs",
    url: "https://github.com/xi72yow/input-remapper-rs",
    featured: true,
    fork: false,
    stack: [
      "Rust",
      "Shell",
      "Dockerfile"
    ],
    image: "/images/input-remapper-rs.webp",
    video: null,
    description: {
      en: "A Rust-based tool for remapping input device events at the kernel level using evdev and uinput. Supports multi-device mapping, terminal-based configuration, and integration with systemd on Linux systems.",
      de: "Ein in Rust geschriebenes Tool zur Neuzuordnung von Eingabegeräte-Ereignissen auf Kernel-Ebene mit evdev und uinput. Unterstützt die Zuordnung mehrerer Geräte, terminalbasierte Konfiguration und Integration mit systemd auf Linux-Systemen."
    }
  }
];
