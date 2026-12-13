import { Toaster as Sonner, type ToasterProps } from "sonner";

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      className="toaster group"
      toastOptions={{
        // Paleta da cidade (tokens ops-* em index.css): painel fosco, cantos retos,
        // sem brilho nem vidro. O tipo da notificação aparece numa faixa à esquerda
        // (com !, porque o CSS do sonner é injetado depois e venceria o empate).
        classNames: {
          toast:
            "group toast group-[.toaster]:bg-ops-panel group-[.toaster]:text-ops-ink group-[.toaster]:border-ops-line group-[.toaster]:rounded-[2px] group-[.toaster]:shadow-[0_12px_32px_rgba(0,0,0,0.45)]",
          title: "group-[.toast]:text-ops-ink group-[.toast]:font-semibold",
          description: "group-[.toast]:text-ops-muted",
          success: "group-[.toaster]:border-l-2! group-[.toaster]:border-l-ops-signal!",
          error: "group-[.toaster]:border-l-2! group-[.toaster]:border-l-ops-oxide!",
          warning: "group-[.toaster]:border-l-2! group-[.toaster]:border-l-ops-sodium!",
          info: "group-[.toaster]:border-l-2! group-[.toaster]:border-l-ops-copper!",
          actionButton:
            "group-[.toast]:bg-ops-ink group-[.toast]:text-ops-panel group-[.toast]:rounded-[2px] group-[.toast]:font-semibold",
          cancelButton: "group-[.toast]:bg-ops-rule group-[.toast]:text-ops-text group-[.toast]:rounded-[2px]",
          closeButton: "group-[.toast]:bg-ops-panel group-[.toast]:border-ops-line group-[.toast]:text-ops-muted",
        },
      }}
      style={
        {
          "--border-radius": "2px",
          "--normal-bg": "#111716",
          "--normal-text": "#e5e6da",
          "--normal-border": "#3c443d",
          "--success-bg": "#111716",
          "--success-text": "#e5e6da",
          "--success-border": "#a7c7b0",
          "--error-bg": "#111716",
          "--error-text": "#e5e6da",
          "--error-border": "#c9553a",
          "--warning-bg": "#111716",
          "--warning-text": "#e5e6da",
          "--warning-border": "#e3a857",
          "--info-bg": "#111716",
          "--info-text": "#e5e6da",
          "--info-border": "#d1b076",
        } as React.CSSProperties
      }
      {...props}
    />
  );
};

export { Toaster };
