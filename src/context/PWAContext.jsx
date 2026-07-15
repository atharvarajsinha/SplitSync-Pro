import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const PWAContext = createContext(null);

export function PWAProvider({ children }) {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [canInstall, setCanInstall] = useState(false);
  const [isInstalled, setIsInstalled] = useState(
    window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone
  );

  useEffect(() => {
    const beforeInstallHandler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setCanInstall(true);
    };

    const appInstalledHandler = () => {
      setDeferredPrompt(null);
      setCanInstall(false);
      setIsInstalled(true);
    };

    window.addEventListener(
      "beforeinstallprompt",
      beforeInstallHandler
    );
    window.addEventListener("appinstalled", appInstalledHandler);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        beforeInstallHandler
      );
      window.removeEventListener(
        "appinstalled",
        appInstalledHandler
      );
    };
  }, []);

  const install = async () => {
    if (!deferredPrompt) return false;

    deferredPrompt.prompt();

    const { outcome } = await deferredPrompt.userChoice;

    if (outcome === "accepted") {
      setDeferredPrompt(null);
      setCanInstall(false);
    }

    return outcome;
  };

  const value = useMemo(
    () => ({
      canInstall: canInstall && !isInstalled,
      isInstalled,
      install,
    }),
    [canInstall, isInstalled, deferredPrompt]
  );

  return (
    <PWAContext.Provider value={value}>
      {children}
    </PWAContext.Provider>
  );
}

export function usePWA() {
  const context = useContext(PWAContext);

  if (!context) {
    throw new Error("usePWA must be used inside PWAProvider");
  }

  return context;
}