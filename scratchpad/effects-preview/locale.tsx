// テスト画面にはNextのルーティングを持ち込まず、本体と同じ翻訳表を使う。
import { createContext, useContext, useCallback } from 'react';
import { translate } from '../../src/i18n/translate';
import type { Locale } from '../../src/i18n/locale';
import type { MessageKey } from '../../src/i18n/messages';
const Context=createContext<Locale>('ja');
export function LocaleProvider({locale,children}:{locale:Locale;children:React.ReactNode}){return <Context.Provider value={locale}>{children}</Context.Provider>}
export function useI18n(){const locale=useContext(Context);const t=useCallback((key:MessageKey,values?:Record<string,string|number>)=>translate(locale,key,values),[locale]);return {locale,t};}
