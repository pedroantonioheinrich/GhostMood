// Listener para quando a extensão é instalada ou atualizada
chrome.runtime.onInstalled.addListener(() => {
  console.log(
    "[GhostMood] Extensão instalada com sucesso! Estéticas prontas para uso."
  );

  // Define um estado inicial vazio caso não exista
  chrome.storage.local.get(["activeMood"], (result) => {
    if (!result.activeMood) {
      chrome.storage.local.set({ activeMood: null });
    }
  });
});

// Listener para mudanças no armazenamento (storage)
// Isso ajuda a sincronizar o estado caso você tenha múltiplas abas abertas
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === "local" && changes.activeMood) {
    console.log(
      `[GhostMood] Mood alterado de ${changes.activeMood.oldValue} para ${changes.activeMood.newValue}`
    );
  }
});

// Mantém o Service Worker vivo para mensagens rápidas se necessário no futuro
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "get_status") {
    chrome.storage.local.get(["activeMood"], (result) => {
      sendResponse({ status: result.activeMood });
    });
    return true; // Mantém o canal de mensagem aberto para resposta assíncrona
  }
});
