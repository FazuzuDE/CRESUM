import type { AppLocale } from '../registry';
import type { SearchAliasCatalog } from './types';
import en from './en';
import ro from './ro';
import ms from './ms';
import el from './el';
import hu from './hu';
import hr from './hr';
import srCyrl from './sr-Cyrl';
import srLatn from './sr-Latn';
import et from './et';
import lv from './lv';
import sq from './sq';
import ca from './ca';
import ga from './ga';
import uz from './uz';
import ka from './ka';
import hy from './hy';
import az from './az';
import af from './af';
import fil from './fil';
import eu from './eu';
import lb from './lb';
import mn from './mn';
import fa from './fa';
import dari from './fa-AF';
import ne from './ne';
import am from './am';
import km from './km';
import my from './my';
import lo from './lo';
import mk from './mk';
import tg from './tg';
import fo from './fo';
import tk from './tk';
import ps from './ps';
import dv from './dv';
import gl from './gl';
import cy from './cy';
import he from './he';
import kk from './kk';
import is from './is';
import be from './be';
import sl from './sl';
import lt from './lt';
import bg from './bg';
import sk from './sk';
import ru from './ru';
import de from './de';
import fr from './fr';
import uk from './uk';
import es from './es';
import ptBR from './pt-BR';
import ptPT from './pt-PT';
import it from './it';
import pl from './pl';
import tr from './tr';
import zhHans from './zh-Hans';
import zhHant from './zh-Hant';
import hi from './hi';
import bn from './bn';
import ar from './ar';
import ur from './ur';
import te from './te';
import ta from './ta';
import ja from './ja';
import vi from './vi';
import mr from './mr';
import id from './id';
import ko from './ko';
import nl from './nl';
import nb from './nb';
import fi from './fi';
import cs from './cs';
import da from './da';
import sv from './sv';
import th from './th';

export const searchAliases: Record<AppLocale, SearchAliasCatalog> = {
  hi,
  bn,
  ar,
  ur,
  te,
  ta,
  ja,
  vi,
  mr,
  id,
  ko,
  nl,
  nb,
  fi,
  cs,
  da,
  sv,
  th,
  en,
  ro,
  ms,
  el,
  hu,
  hr,
  'sr-Cyrl': srCyrl,
  'sr-Latn': srLatn,
  et,
  lv,
  sq,
  ca,
  ga,
  uz,
  ka,
  hy,
  az,
  af,
  fil,
  eu,
  lb,
  mn,
  fa,
  'fa-AF': dari,
  ne,
  am,
  km,
  my,
  lo,
  mk,
  tg,
  fo,
  tk,
  ps,
  dv,
  gl,
  cy,
  he,
  kk,
  is,
  be,
  sl,
  lt,
  bg,
  sk,
  ru,
  de,
  fr,
  uk,
  es,
  'pt-BR': ptBR,
  'pt-PT': ptPT,
  it,
  pl,
  tr,
  'zh-Hans': zhHans,
  'zh-Hant': zhHant,
};
