import { useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="min-h-[40px] px-3.5 py-2 inline-flex items-center gap-2 rounded-xl border border-[#BFE6C7] bg-[#EAF7EC] hover:bg-[#DCF2E0] active:scale-[0.98] text-xs sm:text-sm font-semibold text-[#133A1B] transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3D9A50]"
      >
        <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>Установить на телефон</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="min-h-[40px] px-3.5 py-2 inline-flex items-center gap-2 rounded-xl border border-[#BFE6C7] bg-[#EAF7EC] hover:bg-[#DCF2E0] active:scale-[0.98] text-xs sm:text-sm font-semibold text-[#133A1B] transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3D9A50]"
        >
          <Smartphone className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>На экран «Домой»</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0D2112]/45 backdrop-blur-xs p-0 sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="w-full sm:max-w-sm rounded-t-3xl sm:rounded-3xl bg-white border border-[#D5EBD9] shadow-xl p-5 pb-safe"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="sm:hidden w-10 h-1.5 bg-[#CBE3D0] rounded-full mx-auto mb-3" />
              <div className="flex items-start justify-between gap-3">
                <h3
                  id="ios-install-title"
                  className="text-lg font-bold text-[#122B18]"
                >
                  Установка на iPhone / iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Закрыть инструкцию"
                  className="min-h-[44px] min-w-[44px] -mt-1 -mr-1 flex items-center justify-center rounded-xl text-[#4C6E54] hover:bg-[#EDF7EF]"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <ol className="mt-3 space-y-3 text-sm text-[#2A4A32] leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono font-bold text-[#122B18] shrink-0">
                    1.
                  </span>
                  <span>
                    Нажмите кнопку{' '}
                    <strong className="inline-flex items-center gap-1 text-[#122B18]">
                      <Share className="w-4 h-4 inline" aria-hidden="true" />
                      Поделиться
                    </strong>{' '}
                    на панели браузера Safari.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono font-bold text-[#122B18] shrink-0">
                    2.
                  </span>
                  <span>
                    Прокрутите меню вниз и выберите{' '}
                    <strong className="text-[#122B18]">
                      На экран «Домой»
                    </strong>
                    .
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono font-bold text-[#122B18] shrink-0">
                    3.
                  </span>
                  <span>
                    Нажмите <strong className="text-[#122B18]">Добавить</strong>{' '}
                    — приложение «Росток» появится среди ваших программ и будет
                    работать без интернета.
                  </span>
                </li>
              </ol>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full min-h-[46px] rounded-xl bg-[#8CE09A] hover:bg-[#7AD689] text-sm font-bold text-[#0E2914] transition-colors"
              >
                Понятно
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
