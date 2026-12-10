import { ROUTE_TOTAL_MILES } from '../utils/direction';
import { ChevronLeft, Download, Upload, Trash2, RotateCcw, Instagram, Mail } from 'lucide-react';
import { socialLinks } from '../data/social';
import svgPaths from '../imports/svg-do3t78tvh5';
import type { RideDirection } from '../utils/direction';
import { useState } from 'react';
import type { MeasurementSystem } from '../utils/measurements';
import navBgPattern from 'figma:asset/53e87b274f9e9eae37a672b63e5feb2e3c44276d.png';
import { sampleResources } from '../data/resources';
import { get, set } from 'idb-keyval';
import { STORAGE_KEYS } from '../utils/storage';
import { DEMO_ENABLED, clearDemoRide, isDemoLoaded, loadDemoRide } from '../utils/demoRide';

// The app's globe logo, sized like the lucide icons in the Connect list
function TdsLogo({ size = 18, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path d={svgPaths.pee90000} fill="currentColor" />
    </svg>
  );
}

interface AboutPageProps {
  measurementSystem: MeasurementSystem;
  onChangeMeasurementSystem: (system: MeasurementSystem) => void;
  direction: RideDirection;
  onChangeDirection: (direction: RideDirection) => void;
  locationEnabled: boolean;
  onChangeLocationEnabled: (enabled: boolean) => void;
  onClose: () => void;
}

export function AboutPage({
  measurementSystem,
  onChangeMeasurementSystem,
  direction,
  onChangeDirection,
  locationEnabled,
  onChangeLocationEnabled,
  onClose,
}: AboutPageProps) {
  const [locationNote, setLocationNote] = useState<string | null>(null);

  // Turning location on asks the phone right away, so the permission prompt
  // shows up here instead of later on the map. If the phone says no, stay off.
  const toggleLocation = () => {
    setLocationNote(null);
    if (locationEnabled) {
      onChangeLocationEnabled(false);
      return;
    }
    if (!('geolocation' in navigator)) {
      setLocationNote('This device can’t share its location.');
      return;
    }
    onChangeLocationEnabled(true);
    navigator.geolocation.getCurrentPosition(
      () => {},
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          onChangeLocationEnabled(false);
          setLocationNote('Location is blocked for this app. Allow it in your phone’s Settings, then turn this on again.');
        }
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 60000 },
    );
  };

  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [clearTarget, setClearTarget] = useState<'notes' | 'resupplies' | 'all' | null>(null);

  const handleExportData = async () => {
    const [notes, resupplies, journalEntries] = await Promise.all([
      get(STORAGE_KEYS.notes),
      get(STORAGE_KEYS.resupplies),
      get(STORAGE_KEYS.journal),
    ]);
    const measurement = localStorage.getItem('tour-divide-measurement-system') || 'imperial';

    const data = {
      notes: notes ?? [],
      resupplies: resupplies ?? [],
      journalEntries: journalEntries ?? [],
      measurementSystem: measurement,
      exportDate: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tour-divide-backup-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportData = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async (ev) => {
        try {
          const data = JSON.parse(ev.target?.result as string);
          if (Array.isArray(data.notes)) await set(STORAGE_KEYS.notes, data.notes);
          if (Array.isArray(data.resupplies)) await set(STORAGE_KEYS.resupplies, data.resupplies);
          if (Array.isArray(data.journalEntries)) await set(STORAGE_KEYS.journal, data.journalEntries);
          if (data.measurementSystem) {
            localStorage.setItem('tour-divide-measurement-system', data.measurementSystem);
            onChangeMeasurementSystem(data.measurementSystem);
          }
          alert('Backup imported.');
          window.location.reload();
        } catch {
          alert('Error importing data. Please check the file format.');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  const handleClearData = (target: 'notes' | 'resupplies' | 'all') => {
    setClearTarget(target);
    setShowClearConfirm(true);
  };

  const confirmClearData = async () => {
    if (clearTarget === 'notes' || clearTarget === 'all') {
      // "notes" now means the journal (town notes were merged into it)
      await set(STORAGE_KEYS.notes, []);
      await set(STORAGE_KEYS.journal, []);
    }
    if (clearTarget === 'resupplies' || clearTarget === 'all') {
      await set(STORAGE_KEYS.resupplies, []);
    }
    setShowClearConfirm(false);
    setClearTarget(null);
    window.location.reload();
  };

  const handleDownload = (resource: { fileName?: string }) => {
    alert(`Downloading ${resource.fileName}...\n\nIn production, this would download the GPX file from the server.`);
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffDays = Math.floor(Math.abs(now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) { const weeks = Math.floor(diffDays / 7); return `${weeks} week${weeks === 1 ? '' : 's'} ago`; }
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const gpxFiles = sampleResources.filter(r => r.type === 'gpx');
  const rerouteResources = sampleResources.filter(r => r.type === 'reroute');

  return (
    <div className="fixed inset-0 z-50 bg-[#E6F7FD] flex flex-col">
      {/* Sticky header */}
      <div
        className="flex-shrink-0 sticky top-0 z-20 shadow-sm pt-safe"
        style={{
          backgroundImage: `url(${navBgPattern})`,
          backgroundSize: '300px 300px',
          backgroundPosition: 'center'
        }}
      >
        <div className="max-w-5xl mx-auto px-[20px] py-4 flex items-center gap-4 border-b-2 border-[#40C8EF]">
          <button
            onClick={onClose}
            className="size-[44px] shrink-0 flex items-center justify-center bg-white border-2 border-[#40C8EF] rounded-full text-[#40C8EF] hover:bg-[#F5FCFF] transition-colors touch-manipulation"
            aria-label="Go back"
          >
            <ChevronLeft size={22} strokeWidth={2.5} />
          </button>
          {/* Same size as the Itinerary, Route and Journal titles: bold, 20px */}
          <h1 className="text-[#40C8EF] uppercase font-display font-bold tracking-[-0.36px] text-[20px] flex-1 text-center">
            Settings & About
          </h1>
          {/* Mirrors the back button so the title sits at the true center */}
          <span aria-hidden="true" className="size-[44px] shrink-0" />
        </div>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto">
        {/* Background pattern layer */}
        <div
          className="absolute inset-0 pointer-events-none opacity-20"
          style={{
            backgroundImage: `url(${navBgPattern})`,
            backgroundSize: '300px 300px',
            backgroundPosition: 'center'
          }}
        />

        <div className="box-border flex flex-col gap-[20px] items-center justify-start px-[20px] md:px-[85px] py-[40px] relative z-[1] max-w-[600px] mx-auto w-full pb-[80px]">

          {/* About Section */}
          <div className="w-full">
            <div className="space-y-[16px] text-[#1a1a1a]">
              <p className="font-display font-bold text-[17px] leading-[1.3] tracking-[-0.02em]">
                <span className="uppercase tracking-[0.02em]">Tour Divide Supply</span> is built by{' '}
                <span className="text-[#40C8EF]">JJJJustin</span>,
                a bikepacker and product designer with over 5000 miles on the Tour Divide route.
              </p>
              <p className="text-[14px] leading-relaxed">
                After planning and riding the {ROUTE_TOTAL_MILES} miles from Canada to Mexico, Justin built this app to help
                future riders organize their notes and track resupply points. It isn&apos;t a replacement for
                RideWithGPS or your Garmin. It&apos;s a starting place to fill with your own notes and memories.
              </p>
              <p className="text-[14px] leading-relaxed">
                The app features interactive maps, elevation profiles, and a collaborative notes system where riders can
                document their experiences at each town along the route. All data is stored locally in your browser for
                offline access during your ride.
              </p>
            </div>
          </div>

          {/* Demo builds only: load Justin's 2026 ride to show the app full */}
          {DEMO_ENABLED && (
            <div className="w-full bg-white relative px-6 py-5 space-y-3">
              <div aria-hidden="true" className="absolute border border-dashed border-[#40c8ef] inset-0 pointer-events-none" />
              <p className="relative font-display font-bold text-[#40c8ef] text-[16px] tracking-[-0.36px] uppercase">Demo: Justin&apos;s 2026 ride</p>
              <p className="relative text-[14px] text-[#231f20] leading-relaxed">
                Loads the 2026 finish (20d 13h 55m) with its state splits into the stopwatch, and stamps the Passport on the days Justin got there. Your own data stays as it is.
              </p>
              <div className="relative flex gap-2">
                <button
                  onClick={() => {
                    loadDemoRide();
                    window.location.reload();
                  }}
                  className="flex-1 h-11 rounded-lg bg-[#40C8EF] text-white font-display font-medium uppercase text-[13px]"
                >
                  {isDemoLoaded() ? 'Reload demo' : 'Load demo'}
                </button>
                {isDemoLoaded() && (
                  <button
                    onClick={() => {
                      clearDemoRide();
                      window.location.reload();
                    }}
                    className="flex-1 h-11 rounded-lg border-2 border-[#40C8EF] text-[#40C8EF] font-display font-medium uppercase text-[13px]"
                  >
                    Clear demo
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Connect Section */}
          <div className="w-full">
            <div className="flex gap-[10px] items-center justify-center pb-[12px]">
              <p className="font-display font-bold text-[#40c8ef] text-[18px] tracking-[-0.36px] uppercase whitespace-nowrap">
                Connect
              </p>
            </div>
            <div className="bg-white relative w-full">
              <div aria-hidden="true" className="absolute border border-[#40c8ef] inset-0 pointer-events-none" />
              <ul className="divide-y divide-[#40C8EF]/30">
                {socialLinks.map((link) => {
                  const Icon = link.platform === 'instagram' ? Instagram : link.platform === 'email' ? Mail : TdsLogo;
                  const content = (
                    <>
                      <Icon size={18} className="text-[#40C8EF] shrink-0" />
                      <span className="font-display font-medium text-[12px] uppercase tracking-tight text-[#231f20] w-[84px] shrink-0">
                        {link.label}
                      </span>
                      <span className={`flex-1 min-w-0 truncate text-[13px] ${link.url ? 'text-[#231f20]' : 'text-[#231f20]/40 italic'}`}>
                        {link.url ? (link.handle || link.url) : 'Link coming soon'}
                      </span>
                    </>
                  );
                  return (
                    <li key={link.platform}>
                      {link.url ? (
                        <a
                          href={link.url}
                          {...(link.platform === 'email' ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
                          className="flex items-center gap-3 px-6 py-4 hover:bg-[#F5FCFF] transition-colors touch-manipulation"
                        >
                          {content}
                        </a>
                      ) : (
                        <div className="flex items-center gap-3 px-6 py-4">{content}</div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* Resources Section: current route files */}
          <div className="w-full">
            <div className="flex gap-[10px] items-center justify-center pb-[12px]">
              <p className="font-display font-bold text-[#40c8ef] text-[18px] tracking-[-0.36px] uppercase whitespace-nowrap">
                Resources
              </p>
            </div>
            <div>
              {/* Current GPX downloads, one per route */}
              <div className="bg-white relative w-full">
                <div aria-hidden="true" className="absolute border border-[#40c8ef] inset-0 pointer-events-none" />
                <ul className="divide-y divide-[#40C8EF]/30">
                  {gpxFiles.map((resource) => (
                    <li key={resource.id} className="flex items-center gap-4 px-6 py-4">
                      <div className="flex-1 min-w-0">
                        <p className="font-display font-medium text-[13px] uppercase tracking-tight text-[#231f20]">
                          {resource.title}
                        </p>
                        <p className="text-[13px] text-[#231f20]/70 mt-1">{resource.description}</p>
                        <p className="text-[12px] text-[#231f20]/50 mt-1">
                          {resource.fileName} · {resource.fileSize} · Updated {formatDate(resource.timestamp).replace(/^(Today|Yesterday)$/, (m) => m.toLowerCase())}
                        </p>
                      </div>
                      <button
                        onClick={() => handleDownload(resource)}
                        aria-label={`Download ${resource.title} GPX`}
                        className="w-11 h-11 shrink-0 flex items-center justify-center rounded-full bg-[#40C8EF] text-white hover:bg-[#00B6EB] transition-colors touch-manipulation"
                      >
                        <Download size={18} />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Alerts Section: active reroutes, always red */}
          <div className="w-full">
            <div className="flex gap-[10px] items-center justify-center pb-[12px]">
              <p className="font-display font-bold text-[#40c8ef] text-[18px] tracking-[-0.36px] uppercase whitespace-nowrap">
                Alerts
              </p>
            </div>
            <div className="space-y-4">
              {rerouteResources.length === 0 && (
                <div className="bg-white relative w-full">
                  <div aria-hidden="true" className="absolute border border-[#40c8ef] inset-0 pointer-events-none" />
                  <p className="px-6 py-4 text-[13px] text-[#231f20]/60">No active alerts.</p>
                </div>
              )}
              {rerouteResources.map((resource) => (
                <div key={resource.id} className="border-2 border-[#EF4444] bg-[#FEF2F2] rounded-lg p-4">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-display font-bold text-[#231f20] text-base">{resource.title}</h3>
                    <span className="bg-[#EF4444] text-white text-xs px-2 py-1 rounded uppercase font-display font-medium tracking-tight shrink-0">
                      Reroute
                    </span>
                  </div>
                  <p className="text-sm text-[#231f20]/80 mt-3 leading-relaxed">{resource.description}</p>
                  <div className="text-xs text-[#231f20]/50 mt-3">{formatDate(resource.timestamp)}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Settings Section */}
          <div className="w-full">
            <div className="flex gap-[10px] items-center justify-center pb-[12px]">
              <p className="font-display font-bold text-[#40c8ef] text-[18px] tracking-[-0.36px] uppercase whitespace-nowrap">
                Settings
              </p>
            </div>
            <div className="bg-white relative w-full">
              <div aria-hidden="true" className="absolute border border-[#40c8ef] inset-0 pointer-events-none" />
              <div className="px-6 py-6 space-y-3">

                {/* Ride Direction */}
                <div>
                  <div className="flex bg-white border-2 border-[#40C8EF] rounded-lg overflow-hidden" role="radiogroup" aria-label="Ride direction">
                    <button
                      role="radio"
                      aria-checked={direction === 'sobo'}
                      onClick={() => onChangeDirection('sobo')}
                      className={`flex-1 py-3.5 px-4 transition-all touch-manipulation ${
                        direction === 'sobo' ? 'bg-[#40C8EF] text-white' : 'bg-gray-100 text-[#999] hover:bg-[#F5FCFF]'
                      }`}
                    >
                      <div className="text-sm uppercase font-display font-medium tracking-[-0.36px]">Southbound</div>
                      <div className="text-xs opacity-80">Banff → Antelope Wells</div>
                    </button>
                    <div className="w-px bg-[#40C8EF]" />
                    <button
                      role="radio"
                      aria-checked={direction === 'nobo'}
                      onClick={() => onChangeDirection('nobo')}
                      className={`flex-1 py-3.5 px-4 transition-all touch-manipulation ${
                        direction === 'nobo' ? 'bg-[#40C8EF] text-white' : 'bg-gray-100 text-[#999] hover:bg-[#F5FCFF]'
                      }`}
                    >
                      <div className="text-sm uppercase font-display font-medium tracking-[-0.36px]">Northbound</div>
                      <div className="text-xs opacity-80">Antelope Wells → Banff</div>
                    </button>
                  </div>
                </div>

                {/* Measurement System */}
                <div>
                  <div className="flex bg-white border-2 border-[#40C8EF] rounded-lg overflow-hidden" role="group" aria-label="Measurement system">
                    <button
                      onClick={() => onChangeMeasurementSystem('imperial')}
                      className={`flex-1 py-3.5 px-4 transition-all touch-manipulation ${
                        measurementSystem === 'imperial'
                          ? 'bg-[#40C8EF] text-white'
                          : 'bg-gray-100 text-[#999] hover:bg-[#F5FCFF]'
                      }`}
                    >
                      <div className="text-sm uppercase font-display font-medium tracking-[-0.36px]">Imperial</div>
                      <div className="text-xs opacity-80">Miles & Feet</div>
                    </button>
                    <div className="w-px bg-[#40C8EF]" />
                    <button
                      onClick={() => onChangeMeasurementSystem('metric')}
                      className={`flex-1 py-3.5 px-4 transition-all touch-manipulation ${
                        measurementSystem === 'metric'
                          ? 'bg-[#40C8EF] text-white'
                          : 'bg-gray-100 text-[#999] hover:bg-[#F5FCFF]'
                      }`}
                    >
                      <div className="text-sm uppercase font-display font-medium tracking-[-0.36px]">Metric</div>
                      <div className="text-xs opacity-80">Km & Meters</div>
                    </button>
                  </div>
                </div>

                {/* Location */}
                <div>
                  <button
                    role="switch"
                    aria-checked={locationEnabled}
                    onClick={toggleLocation}
                    className="w-full flex items-center justify-between gap-4 py-3.5 px-4 bg-white border-2 border-[#40C8EF] rounded-lg text-left hover:bg-[#F5FCFF] transition-colors touch-manipulation"
                  >
                    <span className="min-w-0">
                      <span className="block text-sm uppercase font-display font-medium tracking-[-0.36px] text-[#231f20]">Allow location</span>
                      <span className="block text-xs text-[#231f20]/60">Show where you are on the route map</span>
                    </span>
                    <span
                      aria-hidden="true"
                      className={`relative shrink-0 w-12 h-7 rounded-full transition-colors ${locationEnabled ? 'bg-[#40C8EF]' : 'bg-gray-200'}`}
                    >
                      <span
                        className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow motion-safe:transition-transform ${
                          locationEnabled ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </span>
                  </button>
                  {locationNote && <p className="text-xs text-[#231f20]/70 mt-2 px-1">{locationNote}</p>}
                </div>

                {/* Data Management */}
                <div className="space-y-3">
                  <button
                    onClick={handleExportData}
                    className="w-full py-3.5 px-4 rounded-lg border-2 transition-all flex items-center justify-center gap-2 touch-manipulation border-[#40C8EF] text-[#40C8EF] hover:bg-[#F5FCFF]"
                  >
                    <Download size={16} />
                    <span className="text-sm uppercase font-display font-medium tracking-[-0.36px]">Export All Data</span>
                  </button>
                  <button
                    onClick={handleImportData}
                    className="w-full py-3.5 px-4 rounded-lg border-2 transition-all flex items-center justify-center gap-2 touch-manipulation border-[#40C8EF] text-[#40C8EF] hover:bg-[#F5FCFF]"
                  >
                    <Upload size={16} />
                    <span className="text-sm uppercase font-display font-medium tracking-[-0.36px]">Import Data</span>
                  </button>
                  {/* Clear and reset: same size as the buttons above */}
                  <button
                    onClick={() => handleClearData('notes')}
                    className="w-full py-3.5 px-4 rounded-lg border-2 transition-all flex items-center justify-center gap-2 touch-manipulation border-gray-300 text-gray-600 hover:bg-gray-50"
                  >
                    <Trash2 size={16} />
                    <span className="text-sm uppercase font-display font-medium tracking-[-0.36px]">Clear All Journal Entries</span>
                  </button>
                  <button
                    onClick={() => handleClearData('resupplies')}
                    className="w-full py-3.5 px-4 rounded-lg border-2 transition-all flex items-center justify-center gap-2 touch-manipulation border-gray-300 text-gray-600 hover:bg-gray-50"
                  >
                    <Trash2 size={16} />
                    <span className="text-sm uppercase font-display font-medium tracking-[-0.36px]">Clear All Resupplies</span>
                  </button>
                  <button
                    onClick={() => handleClearData('all')}
                    className="w-full py-3.5 px-4 rounded-lg border-2 transition-all flex items-center justify-center gap-2 touch-manipulation border-[#FF6B35] text-[#FF6B35] hover:bg-[#FF6B35] hover:text-white"
                  >
                    <RotateCcw size={16} />
                    <span className="text-sm uppercase font-display font-medium tracking-[-0.36px]">Reset All Data</span>
                  </button>
                  <p className="text-xs text-gray-500 text-center pt-1">
                    ⚠️ This action cannot be undone. ⚠️<br />Export your data first!
                  </p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Confirmation Modal */}
      {showClearConfirm && (
        <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full border-4 border-[#FF6B35] shadow-2xl">
            <h3 className="text-xl mb-5 uppercase font-display font-bold tracking-[-0.36px] text-[#FF6B35]">
              Confirm Delete
            </h3>
            <p className="text-gray-700 mb-8">
              Are you sure you want to clear {clearTarget === 'all' ? 'all your data' : `all ${clearTarget === 'notes' ? 'journal entries' : clearTarget}`}? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => { setShowClearConfirm(false); setClearTarget(null); }}
                className="flex-1 py-3.5 px-4 rounded-lg border-2 border-gray-300 text-gray-700 hover:bg-gray-50 transition-all touch-manipulation"
              >
                Cancel
              </button>
              <button
                onClick={confirmClearData}
                className="flex-1 py-3.5 px-4 rounded-lg bg-[#FF6B35] text-white hover:bg-[#E55A25] transition-all touch-manipulation uppercase font-display font-medium tracking-[-0.36px]"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
