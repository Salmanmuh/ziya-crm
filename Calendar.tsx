import React, { useState } from 'react';
import { calendarEvents } from '../data';
import { ChevronLeftIcon, ChevronRightIcon } from '../components/Icons';

const CalendarPage: React.FC = () => {
    const [currentDate, setCurrentDate] = useState(new Date());

    const handlePrevMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    };

    const handleNextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    };

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);

    const startDayOfWeek = firstDayOfMonth.getDay(); // 0 for Sunday, 1 for Monday, etc.
    const daysInMonth = lastDayOfMonth.getDate();

    const days = [];
    // Days from previous month
    const lastDayOfPrevMonth = new Date(year, month, 0).getDate();
    for (let i = startDayOfWeek; i > 0; i--) {
        days.push({ day: lastDayOfPrevMonth - i + 1, isCurrentMonth: false, date: null });
    }

    // Days of current month
    for (let i = 1; i <= daysInMonth; i++) {
        days.push({ day: i, isCurrentMonth: true, date: new Date(year, month, i) });
    }

    // Days from next month
    const remainingDays = 7 - (days.length % 7);
    if (remainingDays < 7) {
        for (let i = 1; i <= remainingDays; i++) {
            days.push({ day: i, isCurrentMonth: false, date: null });
        }
    }

    const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const isSameDay = (d1: Date, d2: Date) => {
        return d1.getFullYear() === d2.getFullYear() &&
               d1.getMonth() === d2.getMonth() &&
               d1.getDate() === d2.getDate();
    }
    const today = new Date();

    const getEventsForDate = (date: Date) => {
        const dateString = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
        return calendarEvents.filter(event => event.date === dateString);
    }

    return (
        <div className="bg-white h-full rounded-xl border border-gray-200 shadow-sm flex flex-col p-6">
            <header className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-800">
                    {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
                </h2>
                <div className="flex items-center space-x-2">
                    <button onClick={handlePrevMonth} className="p-1.5 rounded-md hover:bg-gray-100 text-gray-500">
                        <ChevronLeftIcon className="w-5 h-5" />
                    </button>
                    <button onClick={handleNextMonth} className="p-1.5 rounded-md hover:bg-gray-100 text-gray-500">
                        <ChevronRightIcon className="w-5 h-5" />
                    </button>
                </div>
            </header>
            <div className="grid grid-cols-7 flex-1">
                {weekdays.map(day => (
                    <div key={day} className="text-center text-sm font-medium text-gray-500 py-2 border-b border-gray-200">
                        {day}
                    </div>
                ))}
                {days.map((dayInfo, index) => {
                    const isToday = dayInfo.isCurrentMonth && dayInfo.date && isSameDay(dayInfo.date, today);
                    const events = dayInfo.date ? getEventsForDate(dayInfo.date) : [];

                    return (
                        <div key={index} className="border-r border-b border-gray-200 p-2 flex flex-col min-h-[120px]">
                            <span className={`self-end text-sm ${isToday ? 'bg-primary-600 text-white rounded-full w-6 h-6 flex items-center justify-center font-bold' : ''} ${!dayInfo.isCurrentMonth ? 'text-gray-300' : 'text-gray-700'}`}>
                                {dayInfo.day}
                            </span>
                            <div className="mt-1 space-y-1">
                                {events.map(event => (
                                    <div key={event.id} className="bg-primary-600 text-white text-xs font-medium p-1.5 rounded-md truncate">
                                        {event.title}
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default CalendarPage;
