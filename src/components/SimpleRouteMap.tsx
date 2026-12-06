import type { Town } from '../types';
import { itinerary } from '../data/itinerary';
import type { MeasurementSystem } from '../utils/measurements';
import { formatDistance, formatElevation, milesToKm, formatNumber } from '../utils/measurements';
import { ChevronDown, ChevronUp, Plus, Trash2, Edit2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { PageLayout } from './PageLayout';
import { inRideOrder, rideMile, routeLabel, type RideDirection } from '../utils/direction';
import type { Note, Resupply, ResupplyKind } from '../types';
import { RESUPPLY_KINDS, kindOf, filled } from '../utils/resupplyKind';
import { ResupplyKindToggle } from './ResupplyKindToggle';
import { telHref } from '../utils/phone';

interface SimpleRouteMapProps {
  towns: Town[];
  /** Southbound lists Banff first; northbound lists Antelope Wells first */
  direction: RideDirection;
  /** Town to open and scroll to, e.g. after "View town" on the Map page */
  focusTownId?: string | null;
  onFocusHandled?: () => void;
  /** Reports the open town (or null) so it can be restored next launch */
  onExpandedTownChange?: (townId: string | null) => void;
  selectedTownId: string | null;
  onTownSelect: (townId: string) => void;
  notesCount: Record<string, number>;
  measurementSystem: MeasurementSystem;
  onClose?: () => void;
  onOpenTimer?: () => void;
  notes: Note[];
  resupplies: Resupply[];
  onAddNote: (townId: string, content: string, imageUrl?: string) => void;
  onDeleteNote: (noteId: string) => void;
  onEditNote: (noteId: string, content: string, imageUrl?: string) => void;
  onAddResupply: (townId: string, resupply: Omit<Resupply, 'id' | 'townId' | 'timestamp'>) => void;
  onDeleteResupply: (resupplyId: string) => void;
  onEditResupply: (resupplyId: string, resupply: Omit<Resupply, 'id' | 'townId' | 'timestamp'>) => void;
  /** Opens the notebook-code box; absent once stops are unlocked */
  onOpenUnlock?: () => void;
}

function ItineraryRow({
  mileage,
  location,
  isClickable,
  linkedTownId,
  town,
  towns,
  measurementSystem,
  notes,
  resupplies,
  onAddNote,
  onDeleteNote,
  onEditNote,
  onAddResupply,
  onDeleteResupply,
  onEditResupply,
  isExpanded,
  onExpandedChange,
  direction,
  onOpenUnlock
}: {
  onOpenUnlock?: () => void;
  isExpanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
  direction: RideDirection;
  mileage: number;
  location: string;
  isClickable: boolean;
  linkedTownId?: string;
  town?: Town;
  towns: Town[];
  measurementSystem: MeasurementSystem;
  notes: Note[];
  resupplies: Resupply[];
  onAddNote: (townId: string, content: string, imageUrl?: string) => void;
  onDeleteNote: (noteId: string) => void;
  onEditNote: (noteId: string, content: string, imageUrl?: string) => void;
  onAddResupply: (townId: string, resupply: Omit<Resupply, 'id' | 'townId' | 'timestamp'>) => void;
  onDeleteResupply: (resupplyId: string) => void;
  onEditResupply: (resupplyId: string, resupply: Omit<Resupply, 'id' | 'townId' | 'timestamp'>) => void;
}) {
  const [activeTab, setActiveTab] = useState<'notes' | ResupplyKind>('resupply');
  const [showNoteForm, setShowNoteForm] = useState(false);
  const [showResupplyForm, setShowResupplyForm] = useState(false);
  const [newNote, setNewNote] = useState('');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editNoteContent, setEditNoteContent] = useState('');
  const [editingResupplyId, setEditingResupplyId] = useState<string | null>(null);
  const [editResupply, setEditResupply] = useState({
    kind: 'resupply' as ResupplyKind,
    name: '',
    hours: '',
    price: '',
    phone: '',
    address: ''
  });
  const [newResupply, setNewResupply] = useState({
    kind: 'resupply' as ResupplyKind,
    name: '',
    hours: '',
    price: '',
    phone: '',
    address: ''
  });

  const handleClick = () => {
    if (isClickable && linkedTownId) {
      onExpandedChange(!isExpanded);
      if (!isExpanded) {
        setActiveTab('resupply');
        setShowNoteForm(false);
        setShowResupplyForm(false);
      }
    }
  };

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    onExpandedChange(!isExpanded);
    if (!isExpanded) {
      setActiveTab('resupply');
      setShowNoteForm(false);
      setShowResupplyForm(false);
    }
  };

  // Distance to the next town in the rider's direction
  const mileageToNext = town ? (() => {
    const townIndex = towns.findIndex(t => t.id === town.id);
    const step = direction === 'nobo' ? -1 : 1;
    const nextTown = towns[townIndex + step];
    return nextTown ? Math.abs(nextTown.mileage - town.mileage) : null;
  })() : null;

  const townNotes = town ? notes.filter(note => note.townId === town.id) : [];
  const townStops = town ? resupplies.filter(resupply => resupply.townId === town.id) : [];
  const countOf = (kind: ResupplyKind) => townStops.filter(r => kindOf(r) === kind).length;
  // Resupply and Lodging tabs share one list and form, filtered by kind
  const stopKind: ResupplyKind = activeTab === 'notes' ? 'resupply' : activeTab;
  const townResupplies = townStops.filter(r => kindOf(r) === stopKind);

  const handleSubmitNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (newNote.trim() && town) {
      onAddNote(town.id, newNote.trim());
      setNewNote('');
      setShowNoteForm(false);
    }
  };

  const handleSubmitResupply = (e: React.FormEvent) => {
    e.preventDefault();
    if (newResupply.name.trim() && town) {
      onAddResupply(town.id, { ...newResupply, kind: stopKind });
      setNewResupply({ kind: 'resupply', name: '', hours: '', price: '', phone: '', address: '' });
      setShowResupplyForm(false);
    }
  };

  const handleEditNote = (note: Note) => {
    setEditingNoteId(note.id);
    setEditNoteContent(note.content);
  };

  const handleSaveNote = () => {
    // Text can be cleared as long as the entry still has its photo
    const hasPhoto = !!notes.find((n) => n.id === editingNoteId)?.imageUrl;
    if (editingNoteId && (editNoteContent.trim() || hasPhoto)) {
      onEditNote(editingNoteId, editNoteContent.trim());
      setEditingNoteId(null);
      setEditNoteContent('');
    }
  };

  const handleCancelEditNote = () => {
    setEditingNoteId(null);
    setEditNoteContent('');
  };

  const handleEditResupply = (resupply: Resupply) => {
    setEditingResupplyId(resupply.id);
    setEditResupply({
      kind: kindOf(resupply),
      name: resupply.name,
      hours: filled(resupply.hours),
      price: resupply.price || '',
      phone: filled(resupply.phone),
      address: resupply.address || ''
    });
  };

  const handleSaveResupply = () => {
    if (editingResupplyId && editResupply.name.trim()) {
      onEditResupply(editingResupplyId, editResupply);
      setEditingResupplyId(null);
      setEditResupply({ kind: 'resupply', name: '', hours: '', price: '', phone: '', address: '' });
    }
  };

  const handleCancelEditResupply = () => {
    setEditingResupplyId(null);
    setEditResupply({ kind: 'resupply', name: '', hours: '', price: '', phone: '', address: '' });
  };

  return (
    <>
      <div
        id={linkedTownId ? `town-row-${linkedTownId}` : undefined}
        className={`content-stretch flex h-[24px] items-center min-h-px min-w-px relative shrink-0 w-full ${
          isClickable ? 'cursor-pointer hover:bg-[#40c8ef]/5 active:bg-[#40c8ef]/10 transition-colors' : ''
        }`}
        onClick={handleClick}
      >
        <div className="content-stretch flex gap-[10px] h-full items-center justify-center relative shrink-0">
          <div aria-hidden="true" className="absolute border border-[#40c8ef] border-solid inset-0 pointer-events-none" />
          <div className="flex flex-col font-display font-medium h-[15px] justify-center leading-[0] not-italic relative shrink-0 text-black text-[12px] text-center uppercase w-[60px]">
            <p className="leading-[normal]">{measurementSystem === 'metric' ? milesToKm(mileage) : mileage}</p>
          </div>
        </div>
        <div className="h-full min-h-px min-w-px relative shrink-0 flex-1">
          <div aria-hidden="true" className="absolute border border-[#40c8ef] border-solid inset-0 pointer-events-none" />
          <div className="flex flex-row items-center justify-center size-full">
            <div
              className={`box-border content-stretch flex gap-[10px] items-center justify-between p-[12px] relative size-full ${
                isClickable ? 'cursor-pointer transition-colors' : ''
              }`}
            >
              <p className={`flex-1 font-display font-medium leading-[normal] min-h-px min-w-px not-italic relative shrink-0 text-black text-[12px] uppercase ${
                ''
              }`}>
                {location}
              </p>
              {isClickable && town && (
                <button
                  onClick={handleToggle}
                  className="flex-shrink-0 ml-2 p-1 hover:bg-[#40c8ef]/10 rounded transition-colors"
                  aria-label={isExpanded ? "Collapse details" : "Expand details"}
                >
                  {isExpanded ? (
                    <ChevronUp size={14} className="text-black" />
                  ) : (
                    <ChevronDown size={14} className="text-black" />
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Expanded Town Details */}
      {isExpanded && isClickable && town && (
        <div className="w-full bg-[#F5FCFF] border-x border-b border-[#40c8ef]">
          <div className="p-3 space-y-3">
            {/* Stats Grid */}
            <div className="grid grid-cols-3 gap-2">
              <div>
                <div className="text-black uppercase font-display font-medium tracking-[-0.36px] text-[12px] mb-1">
                  ELEV
                </div>
                <div className="text-black text-[14px] font-display font-medium leading-[120%]">
                  {formatElevation(town.elevation, measurementSystem)}
                </div>
              </div>
              {town.population && (
                <div>
                  <div className="text-black uppercase font-display font-medium tracking-[-0.36px] text-[12px] mb-1">
                    POP
                  </div>
                  <div className="text-black text-[14px] font-display font-medium leading-[120%]">
                    {formatNumber(town.population)}
                  </div>
                </div>
              )}
              {mileageToNext !== null && (
                <div>
                  <div className="text-black uppercase font-display font-medium tracking-[-0.36px] text-[12px] mb-1">
                    TO NEXT
                  </div>
                  <div className="text-black text-[14px] font-display font-medium leading-[120%]">
                    {formatDistance(mileageToNext, measurementSystem)}
                  </div>
                </div>
              )}
            </div>

            {/* Fun Facts */}
            {town.funFacts && town.funFacts.length > 0 && (
              <div className="pt-2 border-t border-[#40c8ef]/20">
                <div className="space-y-1.5">
                  {town.funFacts.map((fact, index) => (
                    <div key={index} className="text-[13px] text-black flex items-start gap-1.5">
                      <span className="text-black flex-shrink-0 text-[13px] leading-[120%]">•</span>
                      <span className="flex-1 leading-[120%]">{fact}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tabs */}
            <div className="pt-2 border-t border-[#40c8ef]/20 space-y-3">
              <div className="flex gap-1">
                {(['resupply', 'lodging'] as const).map(kind => (
                  <button
                    key={kind}
                    onClick={() => {
                      setActiveTab(kind);
                      setShowNoteForm(false);
                      setShowResupplyForm(false);
                    }}
                    className={`flex-1 min-w-0 px-1.5 py-2 text-[12px] font-display font-medium uppercase tracking-[-0.2px] rounded transition-colors flex items-center justify-center gap-1 whitespace-nowrap ${
                      activeTab === kind
                        ? 'bg-[#40c8ef] text-white'
                        : 'bg-gray-200 text-black hover:bg-gray-300'
                    }`}
                  >
                    {RESUPPLY_KINDS[kind].tab} ({countOf(kind)})
                  </button>
                ))}
                <button
                  onClick={() => {
                    setActiveTab('notes');
                    setShowNoteForm(false);
                    setShowResupplyForm(false);
                  }}
                  className={`flex-1 min-w-0 px-1.5 py-2 text-[12px] font-display font-medium uppercase tracking-[-0.2px] rounded transition-colors flex items-center justify-center gap-1 whitespace-nowrap ${
                    activeTab === 'notes'
                      ? 'bg-[#40c8ef] text-white'
                      : 'bg-gray-200 text-black hover:bg-gray-300'
                  }`}
                >
                  Journal ({townNotes.length})
                </button>
              </div>

              {/* Notes Tab Content */}
              {activeTab === 'notes' && (
                <div className="space-y-2">
                  {townNotes.length === 0 ? (
                    <p className="text-[13px] text-black italic leading-[120%]">No journal entries yet</p>
                  ) : (
                    townNotes.map(note => (
                      <div key={note.id} className="bg-white/50 border border-[#40c8ef]/20 rounded p-1.5 group">
                        {editingNoteId === note.id ? (
                          <div className="space-y-1.5">
                            <textarea
                              value={editNoteContent}
                              onChange={(e) => setEditNoteContent(e.target.value)}
                              className="w-full border border-[#40c8ef] rounded px-1.5 py-1 focus:outline-none focus:ring-1 focus:ring-[#40c8ef]/50 resize-none text-[13px] leading-[120%]"
                              rows={2}
                            />
                            <div className="flex gap-1">
                              <button
                                onClick={handleCancelEditNote}
                                className="flex-1 bg-gray-300 text-black py-2 px-1.5 rounded hover:bg-gray-400 transition-colors text-[11px] font-display font-medium uppercase"
                              >
                                Cancel
                              </button>
                              <button
                                onClick={handleSaveNote}
                                disabled={!editNoteContent.trim() && !note.imageUrl}
                                className="flex-1 bg-[#40c8ef] text-white py-2 px-1.5 rounded hover:bg-[#00B6EB] transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-[11px] font-display font-medium uppercase"
                              >
                                Save
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex justify-between items-start gap-1">
                            {note.content ? (
                              <p className="flex-1 text-[13px] text-black leading-[120%]">{note.content}</p>
                            ) : (
                              // Photo-only entry: show the photo in place of text
                              <img src={note.imageUrl} alt="" className="w-16 h-16 object-cover rounded" />
                            )}
                            {!note.content && <div className="flex-1" />}
                            <div className="flex gap-0.5 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                              <button
                                onClick={() => handleEditNote(note)}
                                className="text-[#999] hover:text-[#40c8ef] transition-colors p-0.5"
                                aria-label="Edit journal entry"
                              >
                                <Edit2 size={10} />
                              </button>
                              <button
                                onClick={() => onDeleteNote(note.id)}
                                className="text-[#999] hover:text-[#FF6B35] transition-colors p-0.5"
                                aria-label="Delete journal entry"
                              >
                                <Trash2 size={10} />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))
                  )}

                  {!showNoteForm ? (
                    <button
                      onClick={() => setShowNoteForm(true)}
                      className="w-full bg-[#40c8ef] text-white py-2.5 px-2 rounded hover:bg-[#00B6EB] transition-colors flex items-center justify-center gap-1 text-[11px] font-display font-medium uppercase tracking-[-0.2px]"
                    >
                      <Plus size={10} />
                      Add Entry
                    </button>
                  ) : (
                    <form onSubmit={handleSubmitNote} className="space-y-1.5">
                      <textarea
                        value={newNote}
                        onChange={(e) => setNewNote(e.target.value)}
                        placeholder="Write a journal entry..."
                        className="w-full border border-[#40c8ef] rounded px-1.5 py-1 focus:outline-none focus:ring-1 focus:ring-[#40c8ef]/50 resize-none text-[13px] leading-[120%]"
                        rows={2}
                        autoFocus
                      />
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setShowNoteForm(false);
                            setNewNote('');
                          }}
                          className="flex-1 bg-gray-300 text-black py-2 px-1.5 rounded hover:bg-gray-400 transition-colors text-[11px] font-display font-medium uppercase"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={!newNote.trim()}
                          className="flex-1 bg-[#40c8ef] text-white py-2 px-1.5 rounded hover:bg-[#00B6EB] transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-[11px] font-display font-medium uppercase"
                        >
                          Add
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}

              {/* Resupply and Lodging Tab Content */}
              {activeTab !== 'notes' && (
                <div className="space-y-2">
                  {townResupplies.length === 0 ? (
                    <div className="space-y-1">
                      <p className="text-[13px] text-black italic leading-[120%]">{stopKind === 'lodging' ? 'No lodging yet' : 'No resupplies yet'}</p>
                      {onOpenUnlock && (
                        <button onClick={onOpenUnlock} className="text-[12px] text-black underline underline-offset-2 text-left">
                          Have a TD Supply notebook? Enter your code to unlock Justin&apos;s stops.
                        </button>
                      )}
                    </div>
                  ) : (
                    townResupplies.map(resupply => (
                      <div
                        key={resupply.id}
                        className="border rounded p-1.5 group"
                        style={{ backgroundColor: RESUPPLY_KINDS[kindOf(resupply)].tint, borderColor: `${RESUPPLY_KINDS[kindOf(resupply)].color}66` }}
                      >
                        {editingResupplyId === resupply.id ? (
                          <div className="space-y-1.5">
                            <ResupplyKindToggle
                              value={editResupply.kind}
                              onChange={(kind) => setEditResupply({ ...editResupply, kind })}
                            />
                            <input
                              type="text"
                              value={editResupply.name}
                              onChange={(e) => setEditResupply({ ...editResupply, name: e.target.value })}
                              placeholder={editResupply.kind === 'lodging' ? 'Motel, cabin or campground *' : 'Store name *'}
                              className="w-full border border-[#40c8ef] rounded px-1.5 py-0.5 focus:outline-none focus:ring-1 focus:ring-[#40c8ef]/50 text-[13px]"
                            />
                            {editResupply.kind === 'lodging' ? (
                              <input
                                type="text"
                                value={editResupply.price}
                                onChange={(e) => setEditResupply({ ...editResupply, price: e.target.value })}
                                placeholder="Price range, e.g. $80-120 (optional)"
                                className="w-full border border-[#40c8ef] rounded px-1.5 py-0.5 focus:outline-none focus:ring-1 focus:ring-[#40c8ef]/50 text-[13px]"
                              />
                            ) : (
                              <input
                                type="text"
                                value={editResupply.hours}
                                onChange={(e) => setEditResupply({ ...editResupply, hours: e.target.value })}
                                placeholder="Hours (optional)"
                                className="w-full border border-[#40c8ef] rounded px-1.5 py-0.5 focus:outline-none focus:ring-1 focus:ring-[#40c8ef]/50 text-[13px]"
                              />
                            )}
                            <input
                              type="text"
                              value={editResupply.phone}
                              onChange={(e) => setEditResupply({ ...editResupply, phone: e.target.value })}
                              placeholder="Phone (optional)" inputMode="tel"
                              className="w-full border border-[#40c8ef] rounded px-1.5 py-0.5 focus:outline-none focus:ring-1 focus:ring-[#40c8ef]/50 text-[13px]"
                            />
                            <input
                              type="text"
                              value={editResupply.address}
                              onChange={(e) => setEditResupply({ ...editResupply, address: e.target.value })}
                              placeholder="Address (optional)"
                              className="w-full border border-[#40c8ef] rounded px-1.5 py-0.5 focus:outline-none focus:ring-1 focus:ring-[#40c8ef]/50 text-[13px]"
                            />
                            <div className="flex gap-1">
                              <button
                                onClick={handleCancelEditResupply}
                                className="flex-1 bg-gray-300 text-black py-2 px-1.5 rounded hover:bg-gray-400 transition-colors text-[11px] font-display font-medium uppercase"
                              >
                                Cancel
                              </button>
                              <button
                                onClick={handleSaveResupply}
                                disabled={!editResupply.name.trim()}
                                className="flex-1 bg-[#40c8ef] text-white py-2 px-1.5 rounded hover:bg-[#00B6EB] transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-[11px] font-display font-medium uppercase"
                              >
                                Save
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex justify-between items-start gap-1">
                            <div className="flex-1">
                              <h4 className="text-black font-display font-bold uppercase text-[13px] leading-[120%]">
                                {resupply.name}
                              </h4>
                              {kindOf(resupply) === 'lodging' ? (
                                filled(resupply.price) && (
                                  <p className="text-[10.5px] text-black leading-[120%] mt-1">
                                    <span className="font-display font-medium text-black">Price:</span> {filled(resupply.price)}
                                  </p>
                                )
                              ) : (
                                filled(resupply.hours) && (
                                  <p className="text-[10.5px] text-black leading-[120%] mt-1">
                                    <span className="font-display font-medium text-black">Hours:</span> {filled(resupply.hours)}
                                  </p>
                                )
                              )}
                              {filled(resupply.phone) && (
                                <p className="text-[10.5px] text-black leading-[120%] mt-1">
                                  <span className="font-display font-medium text-black">Phone:</span>{' '}
                                  {telHref(resupply.phone) ? (
                                    <a href={telHref(resupply.phone)!} className="text-black underline underline-offset-2">
                                      {resupply.phone}
                                    </a>
                                  ) : (
                                    resupply.phone
                                  )}
                                </p>
                              )}
                              {filled(resupply.address) && (
                                <p className="text-[10.5px] text-black leading-[120%] mt-1">
                                  <span className="font-display font-medium text-black">Address:</span>{' '}
                                  <a
                                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(resupply.address)}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-black underline underline-offset-2"
                                  >
                                    {resupply.address}
                                  </a>
                                </p>
                              )}
                            </div>
                            <div className="flex gap-0.5 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                              <button
                                onClick={() => handleEditResupply(resupply)}
                                className="text-[#999] hover:text-[#febc12] transition-colors p-0.5"
                                aria-label="Edit resupply"
                              >
                                <Edit2 size={10} />
                              </button>
                              <button
                                onClick={() => onDeleteResupply(resupply.id)}
                                className="text-[#999] hover:text-[#FF6B35] transition-colors p-0.5"
                                aria-label="Delete resupply"
                              >
                                <Trash2 size={10} />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))
                  )}

                  {!showResupplyForm ? (
                    <button
                      onClick={() => setShowResupplyForm(true)}
                      className="w-full bg-[#40c8ef] text-white py-2.5 px-2 rounded hover:bg-[#00B6EB] transition-colors flex items-center justify-center gap-1 text-[11px] font-display font-medium uppercase tracking-[-0.2px]"
                    >
                      <Plus size={10} />
                      Add {RESUPPLY_KINDS[stopKind].label}
                    </button>
                  ) : (
                    <form onSubmit={handleSubmitResupply} className="space-y-1.5">
                      <input
                        type="text"
                        value={newResupply.name}
                        onChange={(e) => setNewResupply({ ...newResupply, name: e.target.value })}
                        placeholder={stopKind === 'lodging' ? 'Motel, cabin or campground *' : 'Store name *'}
                        className="w-full border border-[#40c8ef] rounded px-1.5 py-0.5 focus:outline-none focus:ring-1 focus:ring-[#40c8ef]/50 text-[13px]"
                        required
                        autoFocus
                      />
                      {stopKind === 'lodging' ? (
                        <input
                          type="text"
                          value={newResupply.price}
                          onChange={(e) => setNewResupply({ ...newResupply, price: e.target.value })}
                          placeholder="Price range, e.g. $80-120 (optional)"
                          className="w-full border border-[#40c8ef] rounded px-1.5 py-0.5 focus:outline-none focus:ring-1 focus:ring-[#40c8ef]/50 text-[13px]"
                        />
                      ) : (
                        <input
                          type="text"
                          value={newResupply.hours}
                          onChange={(e) => setNewResupply({ ...newResupply, hours: e.target.value })}
                          placeholder="Hours (optional)"
                          className="w-full border border-[#40c8ef] rounded px-1.5 py-0.5 focus:outline-none focus:ring-1 focus:ring-[#40c8ef]/50 text-[13px]"
                        />
                      )}
                      <input
                        type="text"
                        value={newResupply.phone}
                        onChange={(e) => setNewResupply({ ...newResupply, phone: e.target.value })}
                        placeholder="Phone (optional)" inputMode="tel"
                        className="w-full border border-[#40c8ef] rounded px-1.5 py-0.5 focus:outline-none focus:ring-1 focus:ring-[#40c8ef]/50 text-[13px]"
                      />
                      <input
                        type="text"
                        value={newResupply.address}
                        onChange={(e) => setNewResupply({ ...newResupply, address: e.target.value })}
                        placeholder="Address (optional)"
                        className="w-full border border-[#40c8ef] rounded px-1.5 py-0.5 focus:outline-none focus:ring-1 focus:ring-[#40c8ef]/50 text-[13px]"
                      />
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setShowResupplyForm(false);
                            setNewResupply({ kind: 'resupply', name: '', hours: '', price: '', phone: '', address: '' });
                          }}
                          className="flex-1 bg-gray-300 text-black py-2 px-1.5 rounded hover:bg-gray-400 transition-colors text-[11px] font-display font-medium uppercase"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={!newResupply.name.trim()}
                          className="flex-1 bg-[#40c8ef] text-white py-2 px-1.5 rounded hover:bg-[#00B6EB] transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-[11px] font-display font-medium uppercase"
                        >
                          Add
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function SimpleRouteMap({ towns, direction, measurementSystem, focusTownId, onFocusHandled, onExpandedTownChange, notes, resupplies, onAddNote, onDeleteNote, onEditNote, onAddResupply, onDeleteResupply, onEditResupply, onOpenUnlock }: SimpleRouteMapProps) {
  // Stops in riding order, with mileposts counted from the rider's start
  const mappedStops = useMemo(() => inRideOrder(itinerary, direction), [direction]);
  // Only one town can be open at a time
  const [expandedStopId, setExpandedStopId] = useState<string | null>(null);
  // Opening a town from the Map page: expand it and bring it into view
  useEffect(() => {
    if (!focusTownId) return;
    const stop = mappedStops.find((st) => st.linkedTownId === focusTownId);
    if (stop) setExpandedStopId(stop.id);
    requestAnimationFrame(() => {
      document.getElementById(`town-row-${focusTownId}`)?.scrollIntoView({ block: 'start' });
    });
    onFocusHandled?.();
  }, [focusTownId, mappedStops, onFocusHandled]);

  useEffect(() => {
    const stop = mappedStops.find((st) => st.id === expandedStopId);
    onExpandedTownChange?.(stop?.linkedTownId ?? null);
  }, [expandedStopId, mappedStops, onExpandedTownChange]);

  return (
    <PageLayout
      title="Itinerary"
      meta={routeLabel(direction)}
    >
          {/* Itinerary List */}
          <div className="content-stretch flex flex-col items-start relative shrink-0 w-[298px] border border-[#40C8EF]">
            {mappedStops.map((stop) => {
              const linkedTown = stop.linkedTownId ? towns.find(t => t.id === stop.linkedTownId) : undefined;
              return (
                <ItineraryRow
                  key={stop.id}
                  isExpanded={expandedStopId === stop.id}
                  onExpandedChange={(open) => setExpandedStopId(open ? stop.id : null)}
                  direction={direction}
                  mileage={rideMile(stop.mileage, direction)}
                  location={stop.location}
                  isClickable={stop.isClickable}
                  linkedTownId={stop.linkedTownId}
                  town={linkedTown}
                  towns={towns}
                  measurementSystem={measurementSystem}
                  notes={notes}
                  resupplies={resupplies}
                  onAddNote={onAddNote}
                  onDeleteNote={onDeleteNote}
                  onEditNote={onEditNote}
                  onAddResupply={onAddResupply}
                  onDeleteResupply={onDeleteResupply}
                  onEditResupply={onEditResupply}
                  onOpenUnlock={onOpenUnlock}
                />
              );
            })}
          </div>
    </PageLayout>
  );
}
