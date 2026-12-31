import { describe, expect, it } from 'vitest';

import { SITE_BASE_LAYERS } from '../route/constants';
import { parseSiteRouteState } from '../route/parse';
import {
  DEFAULT_BASE_LAYER,
  DEFAULT_TILE_ORIGIN,
  isSelectableBaseLayer,
  tileOriginOf,
} from './constants';

describe('tileOriginOf', () => {
  it("gives a direct layer's tile server, and nothing for a layer the backend proxies", () => {
    expect(tileOriginOf('osm-direct')).toBe('https://tile.openstreetmap.org');
    expect(tileOriginOf('osm')).toBeNull();
  });

  it('connects ahead to the tile server of the layer a map opens on', () => {
    expect(DEFAULT_TILE_ORIGIN).toBe(tileOriginOf(DEFAULT_BASE_LAYER));
  });
});

describe('isSelectableBaseLayer', () => {
  it('turns away a name the site does not offer', () => {
    expect(isSelectableBaseLayer('unknown-road')).toBe(false);
    expect(isSelectableBaseLayer('unknown-satellite')).toBe(false);
    expect(isSelectableBaseLayer('toString')).toBe(false);
    expect(isSelectableBaseLayer('nasa_gibs')).toBe(true);
  });

  it('accepts every base layer a site link may carry', () => {
    expect(
      SITE_BASE_LAYERS.filter((layer) => !isSelectableBaseLayer(layer)),
    ).toEqual([]);
  });
});

describe('parseSiteRouteState', () => {
  it('opens a link to a layer the site does not offer on the viewer’s own layer', () => {
    const state = parseSiteRouteState(
      'map',
      ['unknown-road', 'ticket'],
      new URLSearchParams(),
    );

    expect(state.baseLayer).toBeUndefined();
    expect(state.dataType).toBe('ticket');
  });
});
