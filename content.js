// Função principal para ler o estado do storage e aplicar o tema
const refreshMood = () => {
  try {
    // Agora buscamos o mood ativo E as cores customizadas
    chrome.storage.local.get(["activeMood", "customColors"], (result) => {
      if (chrome.runtime.lastError) return;

      const activeMood = result.activeMood;

      // Lista completa incluindo o modo custom
      const allMoods = [
        "mood-cyberpunk",
        "mood-retro",
        "mood-vaporwave",
        "mood-matrix",
        "mood-gremio",
        "mood-custom",
      ];

      // Remove classes anteriores
      document.documentElement.classList.remove(...allMoods);

      if (activeMood) {
        document.documentElement.classList.add(`mood-${activeMood}`);

        // Lógica específica para o Modo Personalizado
        if (activeMood === "custom" && result.customColors) {
          const colors = result.customColors;
          document.documentElement.style.setProperty("--ghost-bg", colors.bg);
          document.documentElement.style.setProperty(
            "--ghost-text",
            colors.text
          );
          document.documentElement.style.setProperty(
            "--ghost-accent",
            colors.accent
          );
        } else {
          // Limpa variáveis customizadas se trocar para um tema pronto
          document.documentElement.style.removeProperty("--ghost-bg");
          document.documentElement.style.removeProperty("--ghost-text");
          document.documentElement.style.removeProperty("--ghost-accent");
        }

        console.log(`[GhostMood] Estética ativa: ${activeMood}`);
      }
    });
  } catch (e) {
    // Erro de contexto invalidado (reload da extensão)
  }
};

// Inicialização
refreshMood();

// Observer para persistência em sites dinâmicos
const observer = new MutationObserver(() => {
  try {
    chrome.storage.local.get(["activeMood"], (result) => {
      if (chrome.runtime.lastError) {
        observer.disconnect();
        return;
      }

      if (result.activeMood) {
        const moodClass = `mood-${result.activeMood}`;
        if (!document.documentElement.classList.contains(moodClass)) {
          refreshMood();
        }
      }
    });
  } catch (e) {
    observer.disconnect();
  }
});

observer.observe(document.documentElement, {
  attributes: true,
  attributeFilter: ["class"],
});
