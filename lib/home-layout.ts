import { HOME_WIDGET_LAYOUT } from './home-dashboard';
import {
  createLayout,
  LayoutRepository,
  parseLayout,
  type WidgetLayout,
} from './widget-layout';

// Stable storage address. Read v1 without writing and upgrade only on explicit save.
export const HOME_LAYOUT_KEY = 'cresum_home_layout_v1';
export type HomeWidgetId = (typeof HOME_WIDGET_LAYOUT)[number]['id'];
export type HomeLayout = WidgetLayout<HomeWidgetId>;
export const defaultHomeLayout = (): HomeLayout =>
  createLayout(HOME_WIDGET_LAYOUT);
export const parseHomeLayout = (value: unknown): HomeLayout =>
  parseLayout(value, HOME_WIDGET_LAYOUT, 'primary');
export class HomeLayoutRepository extends LayoutRepository<HomeWidgetId> {
  constructor(storage: ConstructorParameters<typeof LayoutRepository>[0]) {
    super(storage, HOME_LAYOUT_KEY, HOME_WIDGET_LAYOUT, 'primary');
  }
}
