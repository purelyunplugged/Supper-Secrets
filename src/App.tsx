/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { MailOpen } from 'lucide-react';
import { ArchiveProvider, useArchive } from './context/ArchiveContext';
import { Navbar } from './components/Navbar';
import { TableCodeGate } from './components/TableCodeGate';
import { InvestigatorsArchiveModal } from './components/InvestigatorsArchiveModal';
import { TableInvestigatorsModal } from './components/TableInvestigatorsModal';
import { LeatherNotebookModal } from './components/LeatherNotebookModal';
import { LedgerColorSetupModal } from './components/LedgerColorSetupModal';
import { BookReaderModal } from './components/BookReaderModal';
import { ArchiveCatalogueModal } from './components/ArchiveCatalogueModal';
import { SealedMessagesModal } from './components/SealedMessagesModal';
import { ArchivistCorrespondenceModal } from './components/ArchivistCorrespondenceModal';
import { ArchivistArrivalModal } from './components/ArchivistArrivalModal';
import { ArchiveAtmosphereModal } from './components/ArchiveAtmosphereModal';
import { FinalRegisterModal } from './components/FinalRegisterModal';
import { ArchivistsBell } from './components/ArchivistsBell';
import { NotebookEntryToast } from './components/NotebookEntryToast';
import { DiscoveriesSoFarModal } from './components/DiscoveriesSoFarModal';
import {
  isCorrespondenceUnlocked,
  isSealedMessageUnlocked,
} from './utils/archivistAvailability';
import { ProloguePage } from './pages/ProloguePage';
import { FourStoriesPage } from './pages/FourStoriesPage';
import { WitnessesPage } from './pages/WitnessesPage';
import { SixWordStoryPage } from './pages/SixWordStoryPage';
import { FinalCipherPage } from './pages/FinalCipherPage';
import { EpiloguePage } from './pages/EpiloguePage';
import { HostDeskPage } from './pages/HostDeskPage';
import { StoryVolumePage } from './pages/StoryVolumePage';
import { SecretReadingRoomPage } from './pages/SecretReadingRoomPage';
import { LivingTimelinePage } from './pages/LivingTimelinePage';
import { PortraitGalleryPage } from './pages/PortraitGalleryPage';
import { ConnectionsWallPage } from './pages/ConnectionsWallPage';
import { LiteraryAtlasPage } from './pages/LiteraryAtlasPage';
import { DailyGazettePage } from './pages/DailyGazettePage';
import { PersonalArchivePage } from './pages/PersonalArchivePage';
import { CabinetOfSecretsPage } from './pages/CabinetOfSecretsPage';
import { ArchivistPrivateDeskPage } from './pages/ArchivistPrivateDeskPage';
import { PrivateDeskRevealOverlay } from './components/PrivateDeskRevealOverlay';
import { parseStoryPageId } from './data/storyExpansionCatalog';

function ArchiveWorkspace() {
  const {
    state,
    hasJoinedTable,
    localGuestId,
    localGuestName,
    notebookOpenRequest,
  } = useArchive();
  const [archiveModalOpen, setArchiveModalOpen] = useState(false);
  const [rosterModalOpen, setRosterModalOpen] = useState(false);
  const [notebookOpen, setNotebookOpen] = useState(false);
  const [libraryReaderOpen, setLibraryReaderOpen] = useState(false);
  const [catalogueOpen, setCatalogueOpen] = useState(false);
  const [sealedMessagesOpen, setSealedMessagesOpen] = useState(false);
  const [correspondenceOpen, setCorrespondenceOpen] = useState(false);
  const [correspondenceFocusId, setCorrespondenceFocusId] = useState<string | null>(null);
  const [atmosphereOpen, setAtmosphereOpen] = useState(false);
  const [finalRegisterOpen, setFinalRegisterOpen] = useState(false);

  const arch = state.archivistEnhancements;
  const atmosphereActive = Boolean(
    arch?.features?.atmosphereScreen && arch?.atmosphereActive
  );
  const prevAtmosphereRef = useRef(atmosphereActive);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [state.activePage]);

  useEffect(() => {
    if (notebookOpenRequest) {
      setNotebookOpen(true);
    }
  }, [notebookOpenRequest]);

  useEffect(() => {
    if (atmosphereActive && !prevAtmosphereRef.current && state.activePage !== 'host-desk') {
      setAtmosphereOpen(true);
    } else if (!atmosphereActive && prevAtmosphereRef.current) {
      setAtmosphereOpen(false);
    }
    prevAtmosphereRef.current = atmosphereActive;
  }, [atmosphereActive, state.activePage]);

  if (!hasJoinedTable) {
    return <TableCodeGate />;
  }

  const activeStoryId = parseStoryPageId(state.activePage);

  const needsPseudonymPrompt =
    state.activePage !== 'host-desk' &&
    state.activePage !== 'archivist-private-desk' &&
    !activeStoryId &&
    !localGuestName.trim() &&
    !state.guestProfiles?.[localGuestId];

  const pendingSealedDispatches = arch?.features?.sealedMessages
    ? (arch.sealedMessages || []).filter(
        (m) => isSealedMessageUnlocked(m, state) && !m.dismissedByGuestIds?.[localGuestId]
      )
    : [];

  const pendingCorrespondenceItems = arch?.features?.correspondence
    ? (arch.correspondence || []).filter(
        (c) => isCorrespondenceUnlocked(c, state) && !c.dismissedByGuestIds?.[localGuestId]
      )
    : [];

  const hasPendingArchivistArrival =
    pendingSealedDispatches.length > 0 || pendingCorrespondenceItems.length > 0;

  const renderPage = () => {
    if (activeStoryId) {
      return <StoryVolumePage storyId={activeStoryId} />;
    }
    switch (state.activePage) {
      case 'prologue':
        return <ProloguePage />;
      case 'four-stories':
        return <FourStoriesPage />;
      case 'witnesses':
        return <WitnessesPage />;
      case 'six-word-story':
        return <SixWordStoryPage />;
      case 'final-cipher':
        return <FinalCipherPage />;
      case 'epilogue':
        return <EpiloguePage onOpenFinalRegister={() => setFinalRegisterOpen(true)} />;
      case 'secret-reading-room':
        return <SecretReadingRoomPage />;
      case 'living-timeline':
        return <LivingTimelinePage />;
      case 'portrait-gallery':
        return <PortraitGalleryPage />;
      case 'connections-wall':
        return <ConnectionsWallPage />;
      case 'literary-atlas':
        return <LiteraryAtlasPage />;
      case 'daily-gazette':
        return <DailyGazettePage />;
      case 'personal-archive':
        return <PersonalArchivePage />;
      case 'unclaimed-secrets':
        return <CabinetOfSecretsPage />;
      case 'archivist-private-desk':
        return <ArchivistPrivateDeskPage />;
      case 'host-desk':
        return <HostDeskPage />;
      default:
        return <ProloguePage />;
    }
  };

  return (
    <div className="min-h-[100dvh] flex flex-col">
      <Navbar
        onOpenCaseArchive={() => setArchiveModalOpen(true)}
        onOpenTableRoster={() => setRosterModalOpen(true)}
        onOpenNotebook={() => setNotebookOpen(true)}
        onOpenLibrary={() => setLibraryReaderOpen(true)}
        onOpenCatalogue={() => setCatalogueOpen(true)}
        onOpenSealedMessages={() => setSealedMessagesOpen(true)}
        onOpenCorrespondence={() => {
          setCorrespondenceFocusId(null);
          setCorrespondenceOpen(true);
        }}
        onOpenAtmosphere={() => setAtmosphereOpen(true)}
        onOpenFinalRegister={() => setFinalRegisterOpen(true)}
      />

      {pendingSealedDispatches.length > 0 && state.activePage !== 'host-desk' && (
        <div className="no-print border-b border-[#C9A86A]/45 bg-[#12291E] px-3 sm:px-6 py-2.5">
          <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
            <p className="inline-flex items-center gap-2 text-xs text-[#F2E4C4]">
              <MailOpen className="w-4 h-4 text-[#C9A86A] shrink-0" strokeWidth={1.3} />
              <span>
                <strong>Sealed Dispatch from Professor Hootsworth:</strong>{' '}
                {pendingSealedDispatches[0].title}
              </span>
            </p>
            <button
              type="button"
              onClick={() => setSealedMessagesOpen(true)}
              className="px-3.5 py-1.5 bg-[#C9A86A] text-[#091711] hover:bg-[#DFCA9B] text-[10px] uppercase tracking-[0.16em] font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              Break Seal &amp; Read
            </button>
          </div>
        </div>
      )}

      <PrivateDeskRevealOverlay />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={state.activePage}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="no-print border-t border-[#C9A86A]/15 py-4 sm:py-6 px-3 sm:px-4 text-center">
        <p className="font-display text-xs tracking-[0.24em] uppercase text-[#BFB49C]/65">
          Supper &amp; Secrets · The Chaptered Archive
        </p>
      </footer>

      <InvestigatorsArchiveModal
        isOpen={archiveModalOpen}
        onClose={() => setArchiveModalOpen(false)}
      />

      <TableInvestigatorsModal
        isOpen={rosterModalOpen || needsPseudonymPrompt}
        required={needsPseudonymPrompt}
        onClose={() => setRosterModalOpen(false)}
      />

      <LeatherNotebookModal
        isOpen={notebookOpen}
        onClose={() => setNotebookOpen(false)}
      />

      <NotebookEntryToast />

      <LedgerColorSetupModal />

      <BookReaderModal
        initialBookId={libraryReaderOpen ? 'romeo-and-juliet' : null}
        initialMode="folio"
        onClose={() => setLibraryReaderOpen(false)}
      />

      <ArchiveCatalogueModal
        isOpen={catalogueOpen}
        onClose={() => setCatalogueOpen(false)}
      />

      <SealedMessagesModal
        isOpen={sealedMessagesOpen}
        onClose={() => setSealedMessagesOpen(false)}
      />

      <ArchivistCorrespondenceModal
        isOpen={correspondenceOpen}
        initialSelectedId={correspondenceFocusId}
        onClose={() => {
          setCorrespondenceOpen(false);
          setCorrespondenceFocusId(null);
        }}
      />

      <ArchiveAtmosphereModal
        isOpen={atmosphereOpen}
        onClose={() => setAtmosphereOpen(false)}
      />

      <FinalRegisterModal
        isOpen={finalRegisterOpen}
        onClose={() => setFinalRegisterOpen(false)}
      />

      <ArchivistArrivalModal
        suppressed={
          needsPseudonymPrompt ||
          archiveModalOpen ||
          rosterModalOpen ||
          notebookOpen ||
          libraryReaderOpen ||
          catalogueOpen ||
          sealedMessagesOpen ||
          correspondenceOpen ||
          atmosphereOpen ||
          finalRegisterOpen
        }
        onOpenSealedMessages={() => setSealedMessagesOpen(true)}
        onOpenCorrespondence={(itemId) => {
          setCorrespondenceFocusId(itemId);
          setCorrespondenceOpen(true);
        }}
      />

      <DiscoveriesSoFarModal
        suppressed={
          needsPseudonymPrompt ||
          archiveModalOpen ||
          rosterModalOpen ||
          notebookOpen ||
          libraryReaderOpen ||
          catalogueOpen ||
          sealedMessagesOpen ||
          correspondenceOpen ||
          atmosphereOpen ||
          finalRegisterOpen ||
          hasPendingArchivistArrival
        }
      />

      <ArchivistsBell
        suppressed={
          needsPseudonymPrompt ||
          archiveModalOpen ||
          rosterModalOpen ||
          notebookOpen ||
          libraryReaderOpen ||
          catalogueOpen ||
          sealedMessagesOpen ||
          correspondenceOpen ||
          atmosphereOpen ||
          finalRegisterOpen
        }
      />
    </div>
  );
}

export default function App() {
  return (
    <ArchiveProvider>
      <ArchiveWorkspace />
    </ArchiveProvider>
  );
}
