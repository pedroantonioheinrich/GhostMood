document.addEventListener("DOMContentLoaded", () => {
  const moodCards = document.querySelectorAll(".mood-card");
  const resetBtn = document.getElementById("resetMood");
  const applyBtn = document.getElementById("applyCustom");
  const customSettings = document.getElementById("custom-settings");

  // Inputs de cores do modo personalizado
  const inputs = {
    bg: document.getElementById("customBg"),
    text: document.getElementById("customText"),
    accent: document.getElementById("customAccent"),
  };

  // Lista completa de moods, incluindo o novo 'custom'
  const allMoods = [
    "mood-cyberpunk",
    "mood-retro",
    "mood-vaporwave",
    "mood-matrix",
    "mood-gremio",
    "mood-custom",
  ];

  // 1. Carrega o estado salvo e as cores customizadas ao abrir o menu
  chrome.storage.local.get(["activeMood", "customColors"], (result) => {
    if (result.activeMood) updateUI(result.activeMood);

    // Se já existirem cores salvas, preenche os inputs
    if (result.customColors) {
      inputs.bg.value = result.customColors.bg;
      inputs.text.value = result.customColors.text;
      inputs.accent.value = result.customColors.accent;
    }
  });

  // 2. Evento de clique para selecionar o Mood (Temas prontos + Refresh)
  moodCards.forEach((card) => {
    card.addEventListener("click", () => {
      const selectedMood = card.getAttribute("data-mood");

      chrome.storage.local.set({ activeMood: selectedMood }, () => {
        applyToTabs(selectedMood);
        updateUI(selectedMood);

        // Se NÃO for o modo personalizado (que tem botão próprio), recarrega a página
        if (selectedMood !== "custom") {
          chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs[0]) chrome.tabs.reload(tabs[0].id);
          });
          // Pequeno delay para garantir o salvamento antes de fechar o popup
          setTimeout(() => window.close(), 100);
        }
      });
    });
  });

  // 3. Botão de Aplicar e Recarregar (Específico para o Modo Personalizado)
  applyBtn.addEventListener("click", () => {
    const colors = {
      bg: inputs.bg.value,
      text: inputs.text.value,
      accent: inputs.accent.value,
    };

    // Salva as novas cores e garante que o modo ativo seja o 'custom'
    chrome.storage.local.set(
      { activeMood: "custom", customColors: colors },
      () => {
        // Recarrega a aba atual para aplicar as cores do zero
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
          if (tabs[0]) chrome.tabs.reload(tabs[0].id);
        });
        // Fecha o popup para o usuário ver o resultado
        window.close();
      }
    );
  });

  // 4. Evento para remover filtros (+ Refresh para limpar a página)
  resetBtn.addEventListener("click", () => {
    chrome.storage.local.remove(["activeMood"], () => {
      applyToTabs(null);
      updateUI(null);

      // Recarrega para garantir que o site volte ao visual original
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]) chrome.tabs.reload(tabs[0].id);
      });
      setTimeout(() => window.close(), 100);
    });
  });

  // Função para aplicar o estilo em todas as abas (Injeção Dinâmica)
  function applyToTabs(mood) {
    // CORREÇÃO: Pegamos as cores atuais dos inputs ou do storage para evitar erro de serialização
    const colors = {
      bg: inputs.bg.value,
      text: inputs.text.value,
      accent: inputs.accent.value,
    };

    chrome.tabs.query({}, (tabs) => {
      tabs.forEach((tab) => {
        if (tab.url?.startsWith("http")) {
          chrome.scripting
            .executeScript({
              target: { tabId: tab.id },
              func: (m, list, c) => {
                document.documentElement.classList.remove(...list);
                if (m) {
                  document.documentElement.classList.add(`mood-${m}`);
                  // Se for modo custom, aplica as variáveis CSS dinamicamente
                  if (m === "custom" && c) {
                    document.documentElement.style.setProperty(
                      "--ghost-bg",
                      c.bg
                    );
                    document.documentElement.style.setProperty(
                      "--ghost-text",
                      c.text
                    );
                    document.documentElement.style.setProperty(
                      "--ghost-accent",
                      c.accent
                    );
                  }
                }
              },
              // CORREÇÃO: Passando o objeto 'colors' garantido e serializável
              args: [mood, allMoods, colors],
            })
            .catch(() => {});
        }
      });
    });
  }

  // Atualiza a aparência da interface do Popup
  function updateUI(active) {
    // Mostra ou esconde o painel de cores se o modo for 'custom'
    if (customSettings) {
      customSettings.style.display = active === "custom" ? "block" : "none";
    }

    moodCards.forEach((c) => {
      const moodKey = c.getAttribute("data-mood");
      const isSelected = moodKey === active;

      c.style.opacity = isSelected ? "1" : "0.5";

      if (isSelected) {
        const accentColor = getComputedStyle(document.documentElement)
          .getPropertyValue(`--accent-${moodKey}`)
          .trim();

        c.style.border = `2px solid ${accentColor || "#ffffff"}`;
        c.style.boxShadow = `0 0 10px ${accentColor}33`;
      } else {
        c.style.border = "1px solid #333";
        c.style.boxShadow = "none";
      }
    });
  }
});
