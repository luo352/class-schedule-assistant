import { useState, useEffect } from 'react';
import { useMapStore } from '@/store/mapStore';
import type { TravelMode } from '@/services/mapService';
import { MapPin, Navigation, Footprints, Bike, Bus, Car, Star, Share2, Clock, Route as RouteIcon, ChevronRight, X, Plus, Search } from 'lucide-react';

export const MapNavigation = () => {
  const {
    currentLocation,
    places,
    currentRoute,
    travelMode,
    selectedDestination,
    error,
    getCurrentLocation,
    loadAllPlaces,
    planRoute,
    setTravelMode,
    openExternalNavigation,
    shareRoute,
    saveRoute,
    clearError
  } = useMapStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [showPlaceList, setShowPlaceList] = useState(true);
  const [shareLink, setShareLink] = useState('');
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [routeName, setRouteName] = useState('');

  useEffect(() => {
    getCurrentLocation();
    loadAllPlaces();
  }, [getCurrentLocation, loadAllPlaces]);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => clearError(), 3000);
      return () => clearTimeout(timer);
    }
  }, [error, clearError]);

  const travelModes: { mode: TravelMode; label: string; icon: any }[] = [
    { mode: 'walking', label: '步行', icon: Footprints },
    { mode: 'riding', label: '骑行', icon: Bike },
    { mode: 'transit', label: '公交', icon: Bus },
    { mode: 'driving', label: '驾车', icon: Car }
  ];

  const filteredPlaces = places.filter(p =>
    p.name.includes(searchQuery) || p.address.includes(searchQuery)
  );

  const handleShare = async () => {
    const link = await shareRoute();
    if (link) {
      setShareLink(link);
      navigator.clipboard.writeText(link);
    }
  };

  const handleSave = () => {
    if (routeName.trim()) {
      saveRoute(routeName);
      setShowSaveDialog(false);
      setRouteName('');
    }
  };

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {error && (
        <div className="bg-red-100 border-b border-red-200 px-4 py-2 text-red-700 text-sm">
          {error}
        </div>
      )}

      <div className="bg-white border-b p-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索地点..."
              className="w-full pl-10 pr-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <button
            onClick={getCurrentLocation}
            className="p-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors"
          >
            <Navigation size={20} />
          </button>
        </div>

        <div className="flex gap-2">
          {travelModes.map(({ mode, label, icon: Icon }) => (
            <button
              key={mode}
              onClick={() => setTravelMode(mode)}
              className={`flex-1 flex flex-col items-center gap-1 py-2 rounded-lg transition-colors ${
                travelMode === mode
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Icon size={18} />
              <span className="text-xs">{label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-hidden flex">
        {showPlaceList && (
          <div className="w-64 border-r bg-white overflow-y-auto">
            <div className="p-3 border-b flex items-center justify-between">
              <h3 className="font-semibold text-sm">常用地点</h3>
              <button onClick={() => setShowPlaceList(false)} className="text-gray-400 hover:text-gray-600">
                <X size={16} />
              </button>
            </div>
            <div className="p-2 space-y-1">
              {filteredPlaces.map((place) => (
                <button
                  key={place.id}
                  onClick={() => planRoute(place)}
                  className={`w-full p-3 rounded-lg text-left transition-colors ${
                    selectedDestination?.id === place.id
                      ? 'bg-blue-50 border border-blue-200'
                      : 'hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <MapPin size={16} className="text-blue-500 mt-0.5 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1">
                        <span className="font-medium text-sm truncate">{place.name}</span>
                        {place.isFavorite && <Star size={12} className="text-yellow-500 fill-yellow-500" />}
                      </div>
                      <p className="text-xs text-gray-500 truncate">{place.address}</p>
                    </div>
                    <ChevronRight size={14} className="text-gray-400 flex-shrink-0" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex-1 flex flex-col">
          <div className="flex-1 bg-gradient-to-br from-blue-100 to-green-100 relative overflow-hidden">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center text-gray-500">
                <MapPin size={48} className="mx-auto mb-2 opacity-50" />
                <p className="text-sm">地图区域</p>
                {currentLocation && (
                  <p className="text-xs mt-1">
                    当前位置: {currentLocation.latitude.toFixed(4)}, {currentLocation.longitude.toFixed(4)}
                  </p>
                )}
              </div>
            </div>
            
            {!showPlaceList && (
              <button
                onClick={() => setShowPlaceList(true)}
                className="absolute top-4 left-4 bg-white p-2 rounded-lg shadow-lg hover:shadow-xl transition-shadow"
              >
                <Plus size={20} className="text-gray-600 rotate-45" />
              </button>
            )}
          </div>

          {currentRoute && (
            <div className="bg-white border-t max-h-64 overflow-y-auto">
              <div className="p-4 border-b bg-gray-50">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold">
                    路线：{selectedDestination?.name}
                  </h3>
                  <div className="flex gap-2">
                    <button
                      onClick={handleShare}
                      className="p-1.5 hover:bg-gray-200 rounded-lg text-gray-600"
                      title="分享"
                    >
                      <Share2 size={16} />
                    </button>
                    <button
                      onClick={() => setShowSaveDialog(true)}
                      className="p-1.5 hover:bg-gray-200 rounded-lg text-gray-600"
                      title="保存路线"
                    >
                      <Star size={16} />
                    </button>
                  </div>
                </div>
                <div className="flex gap-6 text-sm">
                  <div className="flex items-center gap-1">
                    <RouteIcon size={14} className="text-blue-500" />
                    <span>{currentRoute.distance}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock size={14} className="text-green-500" />
                    <span>{currentRoute.duration}</span>
                  </div>
                </div>
              </div>

              <div className="p-2">
                {currentRoute.steps.map((step, index) => (
                  <div key={index} className="flex gap-3 py-2">
                    <div className="flex flex-col items-center">
                      <div className="w-2 h-2 rounded-full bg-blue-500" />
                      {index < currentRoute.steps.length - 1 && (
                        <div className="w-0.5 flex-1 bg-blue-200" />
                      )}
                    </div>
                    <div className="flex-1 pb-2">
                      <p className="text-sm">{step.instruction}</p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {step.distance} · {step.duration}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-3 border-t">
                <button
                  onClick={() => openExternalNavigation(travelMode)}
                  className="w-full py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center justify-center gap-2"
                >
                  <Navigation size={18} />
                  导航
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {shareLink && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6">
            <h3 className="text-lg font-semibold mb-4">分享路线</h3>
            <div className="bg-gray-50 p-3 rounded-lg mb-4">
              <p className="text-sm text-gray-600 break-all">{shareLink}</p>
            </div>
            <p className="text-sm text-green-600 mb-4 text-center">链接已复制到剪贴板</p>
            <button
              onClick={() => setShareLink('')}
              className="w-full py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              关闭
            </button>
          </div>
        </div>
      )}

      {showSaveDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6">
            <h3 className="text-lg font-semibold mb-4">保存路线</h3>
            <input
              type="text"
              value={routeName}
              onChange={(e) => setRouteName(e.target.value)}
              placeholder="输入路线名称"
              className="w-full px-4 py-2 border rounded-lg mb-4 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <div className="flex gap-3">
              <button
                onClick={() => setShowSaveDialog(false)}
                className="flex-1 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleSave}
                className="flex-1 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                保存
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};