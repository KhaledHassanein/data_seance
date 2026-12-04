/** ICU formatting and explicit English fallback keep translations out of UI components. */
import { IntlMessageFormat } from 'intl-messageformat';
import { en } from './en';
import { ar } from './ar';
import { ruleCopy } from './ruleCopy';
export type Locale = 'en' | 'ar';
const catalogs = {en:{...en},ar};
for (const [kind,copy] of Object.entries(ruleCopy)) {
 ['explain','alternative','limit','action'].forEach((part,index)=>{ catalogs.en[`rule.${kind}.${part}`]=copy[index]; });
}
/** Formats a known key with ICU values; throws on missing source copy to expose mistakes. */
export function translate(locale: Locale,key:string,values:Record<string,string|number>={}):string {
 const message = catalogs[locale][key] ?? catalogs.en[key];
 if(message===undefined) throw new Error(`Missing catalogue key: ${key}`);
 return String(new IntlMessageFormat(message,locale).format(values));
}
/** Returns localized digits without manually building number strings. */
export function number(locale:Locale,value:number):string { return new Intl.NumberFormat(locale).format(value); }
