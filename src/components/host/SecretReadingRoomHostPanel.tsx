import React from 'react';
import {
  DoorClosed,
  DoorOpen,
  Eye,
  FileText,
  Flame,
  Mail,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useArchive } from '../../context/ArchiveContext';
import {
  createDefaultSecretReadingRoomState,
  SECRET_ROOM_DECORATIVE_OBJECTS,
} from '../../data/archiveContent';
import {
  SecretRoomDecorativeObjectId,
  SecretRoomPlacementKind,
} from '../../types/archive';

export function SecretReadingRoomHostPanel() {
  const {
    state,
    navigateTo,
    setSecretReadingRoomOpen,
    updateSecretReadingRoom,
    resetSecretReadingRoomPlacement,
  } = useArchive();

  const room = state.secretReadingRoom || createDefaultSecretReadingRoomState();

  const handlePlacementKindChange = (kind: SecretRoomPlacementKind) => {
    updateSecretReadingRoom({ placementKind: kind });
  };

  const handleSelectDecorativeObject = (objectId: SecretRoomDecorativeObjectId) => {
    const entry = SECRET_ROOM_DECORATIVE_OBJECTS.find((item) => item.id === objectId);
    updateSecretReadingRoom({
      placementKind: 'object',
      decorativeObjectId: objectId,
      decorativeObjectLabel: entry?.label || room.decorativeObjectLabel,
      decorativeObjectNote: entry?.defaultNote || room.decorativeObjectNote,
    });
  };

  return (
    <div className="space-y-8">
      {/* Open / Close Control Card */}
      <section className="archival-folio p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 pb-6 mb-6 border-b border-[#C9A86A]/20">
          <div className="space-y-1.5">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C9A86A]">
              Atmospheric Victorian Wing · Non-Puzzle Interlude
            </p>
            <h2 className="text-2xl sm:text-3xl font-display font-semibold text-[#F2E4C4]">
              The Secret Reading Room
            </h2>
            <p className="text-xs sm:text-sm text-[#BFB49C] max-w-2xl leading-relaxed">
              Open or close this hidden Victorian library room at any moment during the evening.
              When open, a quiet doorway appears in the navigation bar for guests to enter at their
              leisure.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => navigateTo('secret-reading-room')}
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#C9A86A]/55 bg-[#091711] text-[#DFCA9B] hover:border-[#C9A86A] hover:text-[#F2E4C4] text-xs uppercase tracking-[0.14em] transition-colors whitespace-nowrap shrink-0"
            >
              <Eye className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.35} />
              <span>{room.isOpen ? 'Enter Room' : 'Preview Room'}</span>
            </button>

            <button
              type="button"
              onClick={() => setSecretReadingRoomOpen(!room.isOpen)}
              className={`inline-flex items-center gap-2 px-5 py-2.5 text-xs uppercase tracking-[0.15em] font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                room.isOpen
                  ? 'bg-[#6B1B21] border-[#B44B4F] text-[#F7EFE0] hover:bg-[#7F2128]'
                  : 'bg-[#C9A86A] border-[#C9A86A] text-[#091711] hover:bg-[#DFCA9B]'
              }`}
            >
              {room.isOpen ? (
                <>
                  <DoorClosed className="w-4 h-4" strokeWidth={1.4} />
                  <span>Close Reading Room</span>
                </>
              ) : (
                <>
                  <DoorOpen className="w-4 h-4" strokeWidth={1.4} />
                  <span>Open Reading Room</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="archival-card p-4 space-y-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A]">
              Doorway Status for Guests
            </span>
            <p className="font-display text-xl text-[#F2E4C4]">
              {room.isOpen ? 'Open · Visible in Guest Navigation' : 'Closed · Concealed Behind Paneling'}
            </p>
            <p className="text-xs text-[#BFB49C]">
              {room.isOpen
                ? 'Guests can walk in freely without affecting chapter locks or investigation scores.'
                : 'Guests cannot enter or view items placed on the antique desk until you open the door.'}
            </p>
          </div>

          <div className="archival-card p-4 space-y-2.5">
            <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A]">
              Default Candlelight Mood
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => updateSecretReadingRoom({ candlelightLevel: 'warm' })}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs uppercase tracking-[0.13em] border transition-colors whitespace-nowrap shrink-0 ${
                  room.candlelightLevel === 'warm'
                    ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                    : 'border-[#C9A86A]/30 text-[#DFCA9B] hover:border-[#C9A86A]/65'
                }`}
              >
                <Flame className="w-3.5 h-3.5" strokeWidth={1.35} />
                <span>Warm Candlelight</span>
              </button>
              <button
                type="button"
                onClick={() => updateSecretReadingRoom({ candlelightLevel: 'dim' })}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs uppercase tracking-[0.13em] border transition-colors whitespace-nowrap shrink-0 ${
                  room.candlelightLevel === 'dim'
                    ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                    : 'border-[#C9A86A]/30 text-[#DFCA9B] hover:border-[#C9A86A]/65'
                }`}
              >
                <span>Low Ember Glow</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Optional Desk Placement Card */}
      <section className="archival-folio p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#C9A86A]/20">
          <div>
            <h3 className="text-2xl font-display font-semibold text-[#F2E4C4]">
              Place an Optional Item on the Antique Desk
            </h3>
            <p className="text-xs text-[#BFB49C] mt-1">
              Leave a personal message, an archival document, or a decorative curiosity for guests
              to discover inside the room—or leave the desk clear.
            </p>
          </div>
          <button
            type="button"
            onClick={resetSecretReadingRoomPlacement}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#C9A86A]/35 text-[#BFB49C] hover:text-[#F2E4C4] hover:border-[#C9A86A] text-[11px] uppercase tracking-[0.14em] transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3 h-3" strokeWidth={1.35} />
            <span>Reset Defaults</span>
          </button>
        </div>

        {/* Placement Kind Tabs */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'none', label: 'Clear Desk (Nothing Placed)', icon: DoorClosed },
              { id: 'message', label: 'Optional Message', icon: Mail },
              { id: 'document', label: 'Optional Document', icon: FileText },
              { id: 'object', label: 'Decorative Object', icon: Sparkles },
            ] as const
          ).map(({ id, label, icon: Icon }) => {
            const selected = room.placementKind === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handlePlacementKindChange(id)}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-[0.13em] border transition-colors whitespace-nowrap shrink-0 ${
                  selected
                    ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                    : 'border-[#C9A86A]/30 bg-[#091711]/75 text-[#BFB49C] hover:text-[#F2E4C4] hover:border-[#C9A86A]/65'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.35} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {room.placementKind === 'none' && (
          <div className="archival-card p-5 text-xs sm:text-sm text-[#BFB49C] italic">
            The antique leather blotter is currently clear. Guests will enjoy the bookshelves,
            candlelight, locked cabinet, and mysterious portrait purely for atmosphere.
          </div>
        )}

        {room.placementKind === 'message' && (
          <div className="archival-card p-5 sm:p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A] mb-1.5">
                  Note Heading
                </label>
                <input
                  type="text"
                  value={room.messageTitle}
                  onChange={(e) => updateSecretReadingRoom({ messageTitle: e.target.value })}
                  placeholder="A Quiet Note from Your Host"
                  className="w-full px-3.5 py-2.5 bg-[#091711] border border-[#C9A86A]/40 text-sm text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A] mb-1.5">
                  Signature Line
                </label>
                <input
                  type="text"
                  value={room.messageSignature}
                  onChange={(e) => updateSecretReadingRoom({ messageSignature: e.target.value })}
                  placeholder="With warm regards, Your Host"
                  className="w-full px-3.5 py-2.5 bg-[#091711] border border-[#C9A86A]/40 text-sm text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
                />
              </div>
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A] mb-1.5">
                Message Body
              </label>
              <textarea
                rows={4}
                value={room.messageBody}
                onChange={(e) => updateSecretReadingRoom({ messageBody: e.target.value })}
                placeholder="Write a warm note, toast, or keepsake thought for your table..."
                className="w-full px-3.5 py-2.5 bg-[#091711] border border-[#C9A86A]/40 text-sm text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A] leading-relaxed"
              />
            </div>
          </div>
        )}

        {room.placementKind === 'document' && (
          <div className="archival-card p-5 sm:p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A] mb-1.5">
                  Document Title
                </label>
                <input
                  type="text"
                  value={room.documentTitle}
                  onChange={(e) => updateSecretReadingRoom({ documentTitle: e.target.value })}
                  placeholder="Memorandum of the East Alcove"
                  className="w-full px-3.5 py-2.5 bg-[#091711] border border-[#C9A86A]/40 text-sm text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A] mb-1.5">
                  Archival Reference Header
                </label>
                <input
                  type="text"
                  value={room.documentReference}
                  onChange={(e) => updateSecretReadingRoom({ documentReference: e.target.value })}
                  placeholder="PRIVATE COLLECTION · FOLIO UNCATALOGUED"
                  className="w-full px-3.5 py-2.5 bg-[#091711] border border-[#C9A86A]/40 text-sm font-mono text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
                />
              </div>
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A] mb-1.5">
                Document Text
              </label>
              <textarea
                rows={4}
                value={room.documentBody}
                onChange={(e) => updateSecretReadingRoom({ documentBody: e.target.value })}
                placeholder="Enter the manuscript, menu keepsake, toast, or parchment letter text..."
                className="w-full px-3.5 py-2.5 bg-[#091711] border border-[#C9A86A]/40 text-sm text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A] leading-relaxed"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A] mb-1.5">
                Margin Provenance Note (Optional)
              </label>
              <input
                type="text"
                value={room.documentNote}
                onChange={(e) => updateSecretReadingRoom({ documentNote: e.target.value })}
                placeholder="Left upon the antique desk for guests to read at leisure."
                className="w-full px-3.5 py-2.5 bg-[#091711] border border-[#C9A86A]/40 text-sm text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
              />
            </div>
          </div>
        )}

        {room.placementKind === 'object' && (
          <div className="archival-card p-5 sm:p-6 space-y-5">
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A] mb-2.5">
                Choose a Victorian Keepsake Object
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {SECRET_ROOM_DECORATIVE_OBJECTS.map((obj) => {
                  const active = room.decorativeObjectId === obj.id;
                  return (
                    <button
                      key={obj.id}
                      type="button"
                      onClick={() => handleSelectDecorativeObject(obj.id)}
                      className={`text-left p-3.5 border transition-colors ${
                        active
                          ? 'bg-[#163326] border-[#C9A86A] text-[#F2E4C4]'
                          : 'bg-[#091711]/85 border-[#C9A86A]/25 text-[#BFB49C] hover:border-[#C9A86A]/65 hover:text-[#DFCA9B]'
                      }`}
                    >
                      <span className="block font-display text-base font-semibold">
                        {obj.label}
                      </span>
                      <span className="block font-mono text-[9px] uppercase tracking-[0.14em] text-[#C9A86A]/85 mt-1">
                        {obj.provenance}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#C9A86A]/15">
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A] mb-1.5">
                  Display Title
                </label>
                <input
                  type="text"
                  value={room.decorativeObjectLabel}
                  onChange={(e) =>
                    updateSecretReadingRoom({ decorativeObjectLabel: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 bg-[#091711] border border-[#C9A86A]/40 text-sm text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A] mb-1.5">
                  Accompanying Desk Plaque Note
                </label>
                <input
                  type="text"
                  value={room.decorativeObjectNote}
                  onChange={(e) =>
                    updateSecretReadingRoom({ decorativeObjectNote: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 bg-[#091711] border border-[#C9A86A]/40 text-sm text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
                />
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
