export interface Location {
  latitude: number;
  longitude: number;
  address?: string;
  name?: string;
}

export interface Place {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  type: 'classroom' | 'dormitory' | 'library' | 'canteen' | 'other';
  isFavorite?: boolean;
}

export interface RouteStep {
  instruction: string;
  distance: string;
  duration: string;
  latitude: number;
  longitude: number;
}

export interface RouteResult {
  distance: string;
  duration: string;
  steps: RouteStep[];
  startLocation: Location;
  endLocation: Location;
  polyline?: string;
}

export type TravelMode = 'walking' | 'riding' | 'transit' | 'driving';

const MOCK_LOCATION = { latitude: 39.908823, longitude: 116.39747, address: '北京市中心' };

const CLASSROOMS: Place[] = [
  { id: '1', name: '教学楼A101', address: '主教学楼一层东侧', latitude: 39.909823, longitude: 116.39847, type: 'classroom', isFavorite: true },
  { id: '2', name: '教学楼B202', address: '理科楼二层西侧', latitude: 39.907823, longitude: 116.39647, type: 'classroom', isFavorite: true },
  { id: '3', name: '图书馆301', address: '图书馆三层', latitude: 39.910823, longitude: 116.39547, type: 'library', isFavorite: false },
  { id: '4', name: '实验楼C405', address: '实验楼四层', latitude: 39.906823, longitude: 116.39947, type: 'classroom', isFavorite: false },
  { id: '5', name: '学生宿舍3号楼', address: '宿舍区3号楼', latitude: 39.912823, longitude: 116.39347, type: 'dormitory', isFavorite: false },
  { id: '6', name: '第一食堂', address: '生活区', latitude: 39.911823, longitude: 116.39247, type: 'canteen', isFavorite: false }
];

export const mapService = {
  async getCurrentLocation(): Promise<Location> {
    if ('geolocation' in navigator) {
      return new Promise((resolve) => {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            resolve({
              latitude: position.coords.latitude,
              longitude: position.coords.longitude
            });
          },
          () => {
            resolve(MOCK_LOCATION);
          },
          { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
        );
      });
    }
    return MOCK_LOCATION;
  },

  async getPlaceByName(name: string): Promise<Place[]> {
    return CLASSROOMS.filter(p => 
      p.name.includes(name) || p.address.includes(name)
    );
  },

  async getNearbyPlaces(_location: Location, _radius: number = 1000): Promise<Place[]> {
    return CLASSROOMS.slice(0, 5);
  },

  async getFavoritePlaces(): Promise<Place[]> {
    return CLASSROOMS.filter(p => p.isFavorite);
  },

  async getAllPlaces(): Promise<Place[]> {
    return CLASSROOMS;
  },

  async addPlace(place: Omit<Place, 'id'>): Promise<Place> {
    const newPlace = {
      ...place,
      id: Date.now().toString()
    };
    CLASSROOMS.push(newPlace);
    return newPlace;
  },

  async updatePlace(id: string, updates: Partial<Place>): Promise<Place> {
    const index = CLASSROOMS.findIndex(p => p.id === id);
    if (index !== -1) {
      CLASSROOMS[index] = { ...CLASSROOMS[index], ...updates };
      return CLASSROOMS[index];
    }
    throw new Error('Place not found');
  },

  async deletePlace(id: string): Promise<void> {
    const index = CLASSROOMS.findIndex(p => p.id === id);
    if (index !== -1) {
      CLASSROOMS.splice(index, 1);
    }
  },

  async planRoute(
    start: Location,
    end: Location,
    mode: TravelMode
  ): Promise<RouteResult> {
    const latDiff = end.latitude - start.latitude;
    const lonDiff = end.longitude - start.longitude;
    const distance = Math.sqrt(latDiff * latDiff + lonDiff * lonDiff) * 111;
    
    const speedMap = {
      walking: 5,
      riding: 15,
      transit: 20,
      driving: 40
    };
    const speed = speedMap[mode];
    const duration = distance / speed * 60;

    const stepCount = Math.max(3, Math.floor(distance * 2));
    const steps: RouteStep[] = [];
    
    for (let i = 0; i < stepCount; i++) {
      const ratio = (i + 1) / stepCount;
      const stepLat = start.latitude + latDiff * ratio;
      const stepLon = start.longitude + lonDiff * ratio;
      
      const instructions: Record<TravelMode, string[]> = {
        walking: ['向北直行', '左转', '右转', '继续直行', '到达目的地'],
        riding: ['向北骑行', '左转进入主路', '沿自行车道直行', '右转', '到达目的地'],
        transit: ['步行至公交站', '乘坐公交X路', '经过3站后下车', '步行500米', '到达目的地'],
        driving: ['从起点出发', '沿主干道直行', '通过红绿灯路口', '右转进入校园路', '到达目的地']
      };
      
      const instructionSet = instructions[mode];
      steps.push({
        instruction: instructionSet[i % instructionSet.length],
        distance: (distance / stepCount).toFixed(1) + '公里',
        duration: Math.ceil(duration / stepCount) + '分钟',
        latitude: stepLat,
        longitude: stepLon
      });
    }

    return {
      distance: distance.toFixed(2) + '公里',
      duration: Math.ceil(duration) + '分钟',
      steps,
      startLocation: start,
      endLocation: end
    };
  },

  async shareRoute(_route: RouteResult): Promise<string> {
    const shareId = Math.random().toString(36).substr(2, 8);
    return `${window.location.origin}/route/${shareId}`;
  },

  async saveRoute(name: string, route: RouteResult): Promise<void> {
    const savedRoutes = JSON.parse(localStorage.getItem('savedRoutes') || '[]');
    savedRoutes.push({ name, route, savedAt: new Date().toISOString() });
    localStorage.setItem('savedRoutes', JSON.stringify(savedRoutes));
  },

  async getSavedRoutes(): Promise<Array<{ name: string; route: RouteResult; savedAt: string }>> {
    return JSON.parse(localStorage.getItem('savedRoutes') || '[]');
  },

  openExternalNavigation(
    destination: Location,
    destinationName: string,
    mode: TravelMode
  ): void {
    const modeParams: Record<TravelMode, string> = {
      walking: 'walk',
      riding: 'bike',
      transit: 'bus',
      driving: 'car'
    };
    
    const isMobile = /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    
    if (isMobile) {
      const url = `https://uri.amap.com/navigation?to=${destination.longitude},${destination.latitude},${encodeURIComponent(destinationName)}&mode=${modeParams[mode]}&src=classschedule`;
      window.open(url, '_blank');
    } else {
      const url = `https://ditu.amap.com/dir?from[name]=我的位置&from[lnglat]=&to[name]=${encodeURIComponent(destinationName)}&to[lnglat]=${destination.longitude},${destination.latitude}&type=${modeParams[mode]}`;
      window.open(url, '_blank');
    }
  }
};