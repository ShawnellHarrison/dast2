'use client';

import { useState } from 'react';
import { Calendar as CalendarIcon, GripVertical } from 'lucide-react';
import { Quest } from './QuestList';
import { Calendar } from './ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { format } from 'date-fns';

export default function MasterCalendar({ quests }: { quests: Quest[] }) {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());

  const modifiers = {
    hasQuest: quests.map((quest) => new Date(quest.date)),
  };

  const modifiersClassNames = {
    hasQuest: 'has-quest',
  };

  const questsForSelectedDay = selectedDate
    ? quests.filter(
        (quest) => quest.date === format(selectedDate, 'yyyy-MM-dd')
      )
    : [];

  return (
    <>
      <style>{`
        .has-quest:not([aria-selected]) {
            position: relative;
        }
        .has-quest:not([aria-selected])::after {
            content: '';
            position: absolute;
            bottom: 4px;
            left: 50%;
            transform: translateX(-50%);
            width: 4px;
            height: 4px;
            border-radius: 50%;
            background-color: hsl(var(--primary));
        }
        .dark .has-quest:not([aria-selected])::after {
            background-color: hsl(var(--primary-foreground));
        }
        .rdp-day[aria-selected] {
            background-color: hsl(var(--primary)) !important;
            color: hsl(var(--primary-foreground)) !important;
        }
      `}</style>
      <Popover>
        <PopoverTrigger asChild>
          <button className="icon-bubble" aria-label="Open master calendar">
            <CalendarIcon className="w-7 h-7" />
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-4 glass">
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={setSelectedDate}
            className="p-0"
            modifiers={modifiers}
            modifiersClassNames={modifiersClassNames}
          />
          <div className="mt-4">
            <h3 className="text-lg font-semibold text-white/90 mb-2">
              Quests for{' '}
              {selectedDate ? format(selectedDate, 'PPP') : 'selected date'}
            </h3>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
              {questsForSelectedDay.length > 0 ? (
                questsForSelectedDay.map((quest) => (
                  <div
                    key={quest.id}
                    className="flex items-center gap-2 p-2 rounded-md bg-white/5"
                  >
                    <GripVertical className="w-4 h-4 text-white/50" />
                    <span className="text-sm text-white/80 flex-1">
                      {quest.title}
                    </span>
                    <span className="xp-badge !py-0.5 !px-1.5 !text-xs">
                      +{quest.xp}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-white/60">No quests for this day.</p>
              )}
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </>
  );
}
