import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { mapService, type Place, type Location, type RouteResult, type TravelMode } from '@/services/mapService';

interface MapState {
  currentLocation: Location | null;
  places: Place[];
  favoritePlaces: Place[];
  currentRoute: RouteResult | null;
  savedRoutes: Array<{ name: string; route: RouteResult; savedAt: string }>;
  travelMode: TravelMode;
  selectedDestination: Place | null;
  isLoading: boolean;
  error: string | null;

  setCurrentLocation: (location: Location) => void;
  getCurrentLocation: () => Promise<void>;
  searchPlaces: (query: string) => Promise<void>;
  loadAllPlaces: () => Promise<void>;
  loadFavoritePlaces: () => Promise<void>;
  addPlace: (place: Omit<Place, 'id'>) => Promise<void>;
  updatePlace: (id: string, updates: Partial<Place>) => Promise<void>;
  deletePlace: (id: string) => Promise<void>;
  planRoute: (destination: Place) => Promise<void>;
  setTravelMode: (mode: TravelMode) => void;
  setSelectedDestination: (place: Place | null) => void;
  saveRoute: (name: string) => Promise<void>;
  loadSavedRoutes: () => Promise<void>;
  shareRoute: () => Promise<string | null>;
  openExternalNavigation: (mode: TravelMode) => void;
  clearError: () => void;
}

export const useMapStore = create<MapState>()(
  persist(
    (set, get) => ({
      currentLocation: null,
      places: [],
      favoritePlaces: [],
      currentRoute: null,
      savedRoutes: [],
      travelMode: 'walking',
      selectedDestination: null,
      isLoading: false,
      error: null,

      setCurrentLocation: (location) => {
        set({ currentLocation: location });
      },

      getCurrentLocation: async () => {
        set({ isLoading: true, error: null });
        try {
          const location = await mapService.getCurrentLocation();
          set({ currentLocation: location });
        } catch (error) {
          set({ error: '获取位置失败，请检查定位权限' });
        } finally {
          set({ isLoading: false });
        }
      },

      searchPlaces: async (query) => {
        set({ isLoading: true, error: null });
        try {
          const places = await mapService.getPlaceByName(query);
          set({ places });
        } catch (error) {
          set({ error: '搜索地点失败' });
        } finally {
          set({ isLoading: false });
        }
      },

      loadAllPlaces: async () => {
        set({ isLoading: true, error: null });
        try {
          const places = await mapService.getAllPlaces();
          set({ places });
        } catch (error) {
          set({ error: '加载地点失败' });
        } finally {
          set({ isLoading: false });
        }
      },

      loadFavoritePlaces: async () => {
        try {
          const places = await mapService.getFavoritePlaces();
          set({ favoritePlaces: places });
        } catch (error) {
          console.error('Load favorite places failed:', error);
        }
      },

      addPlace: async (place) => {
        set({ isLoading: true, error: null });
        try {
          await mapService.addPlace(place);
          await get().loadAllPlaces();
        } catch (error) {
          set({ error: '添加地点失败' });
        } finally {
          set({ isLoading: false });
        }
      },

      updatePlace: async (id, updates) => {
        set({ isLoading: true, error: null });
        try {
          await mapService.updatePlace(id, updates);
          await get().loadAllPlaces();
        } catch (error) {
          set({ error: '更新地点失败' });
        } finally {
          set({ isLoading: false });
        }
      },

      deletePlace: async (id) => {
        set({ isLoading: true, error: null });
        try {
          await mapService.deletePlace(id);
          await get().loadAllPlaces();
        } catch (error) {
          set({ error: '删除地点失败' });
        } finally {
          set({ isLoading: false });
        }
      },

      planRoute: async (destination) => {
        const { currentLocation, travelMode } = get();
        if (!currentLocation) {
          set({ error: '请先获取当前位置' });
          return;
        }
        
        set({ isLoading: true, error: null, selectedDestination: destination });
        try {
          const route = await mapService.planRoute(currentLocation, destination, travelMode);
          set({ currentRoute: route });
        } catch (error) {
          set({ error: '路径规划失败' });
        } finally {
          set({ isLoading: false });
        }
      },

      setTravelMode: (mode) => {
        set({ travelMode: mode });
        const { selectedDestination, currentLocation } = get();
        if (selectedDestination && currentLocation) {
          get().planRoute(selectedDestination);
        }
      },

      setSelectedDestination: (place) => {
        set({ selectedDestination: place });
      },

      saveRoute: async (name) => {
        const { currentRoute } = get();
        if (!currentRoute) return;
        
        try {
          await mapService.saveRoute(name, currentRoute);
          await get().loadSavedRoutes();
        } catch (error) {
          console.error('Save route failed:', error);
        }
      },

      loadSavedRoutes: async () => {
        try {
          const routes = await mapService.getSavedRoutes();
          set({ savedRoutes: routes });
        } catch (error) {
          console.error('Load saved routes failed:', error);
        }
      },

      shareRoute: async () => {
        const { currentRoute } = get();
        if (!currentRoute) return null;
        
        try {
          return await mapService.shareRoute(currentRoute);
        } catch (error) {
          set({ error: '生成分享链接失败' });
          return null;
        }
      },

      openExternalNavigation: (mode) => {
        const { selectedDestination } = get();
        if (!selectedDestination) return;
        
        mapService.openExternalNavigation(
          { latitude: selectedDestination.latitude, longitude: selectedDestination.longitude },
          selectedDestination.name,
          mode
        );
      },

      clearError: () => {
        set({ error: null });
      }
    }),
    {
      name: 'map-storage',
      partialize: (state) => ({
        savedRoutes: state.savedRoutes,
        travelMode: state.travelMode,
        places: state.places
      })
    }
  )
);