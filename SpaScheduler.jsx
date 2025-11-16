import React, { useState } from "react";

export default function SpaScheduler() {
  const [name, setName] = useState("");
  const [role, setRole] = useState("receptionist");
  const [daysOff, setDaysOff] = useState([]);
  const [maxDailyHours, setMaxDailyHours] = useState(8);
  const [maxWeeklyHours, setMaxWeeklyHours] = useState(40);
  const [minRest, setMinRest] = useState(12);
  const [preferences, setPreferences] = useState("");

  const [colleagues, setColleagues] = useState([]);
  const [schedule, setSchedule] = useState({}); // { Mon: [{ name, hours }] }

  const toggleDayOff = (day) => {
    if (daysOff.includes(day)) {
      setDaysOff(daysOff.filter((d) => d !== day));
    } else {
      setDaysOff([...daysOff, day]);
    }
  };

  const addColleague = () => {
    if (!name.trim()) return;
    const daysOffCopy = [...daysOff];
    setColleagues([
      ...colleagues,
      {
        name,
        role,
        daysOff: daysOffCopy,
        maxDailyHours,
        maxWeeklyHours,
        minRest,
        preferences,
      },
    ]);

    setName("");
    setRole("receptionist");
    setDaysOff([]);
    setMaxDailyHours(8);
    setMaxWeeklyHours(40);
    setMinRest(12);
    setPreferences("");
  };

  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  const handleDrop = (day, colName) => {
    const col = colleagues.find((c) => c.name === colName);
    if (!col) return;

    // Constraint 1: Days off
    if (col.daysOff.includes(day)) {
      alert(`${col.name} has ${day} as a day off.`);
      return;
    }

    // Calculate assigned hours
    const dailyAssignments = schedule[day] || [];
    const weeklyHours = Object.values(schedule)
      .flat()
      .filter((e) => e.name === col.name)
      .reduce((sum, e) => sum + e.hours, 0);

    // Constraint 2: Weekly limit
    if (weeklyHours + 8 > col.maxWeeklyHours) {
      alert(`${col.name} would exceed weekly maximum of ${col.maxWeeklyHours} hours (currently at ${weeklyHours} hours).`);
      return;
    }

    // Constraint 3: Daily limit
    const alreadyToday = dailyAssignments.find((e) => e.name === col.name);
    if (alreadyToday) {
      alert(`${col.name} is already assigned to ${day}.`);
      return;
    }

    if (8 > col.maxDailyHours) {
      alert(`${col.name} has a daily maximum of ${col.maxDailyHours} hours.`);
      return;
    }

    // Constraint 4: Min rest — check previous day
    const prevIndex = days.indexOf(day) - 1;
    if (prevIndex >= 0) {
      const prevDay = days[prevIndex];
      const prevAssignments = schedule[prevDay] || [];
      const workedPrev = prevAssignments.find((e) => e.name === col.name);
      if (workedPrev) {
        if (col.minRest < 12) {
          alert(`${col.name} needs at least ${col.minRest} hours rest between shifts (worked on ${prevDay}).`);
          return;
        }
      }
    }

    // Assign
    const updated = {
      ...schedule,
      [day]: [...dailyAssignments, { name: col.name, hours: 8 }],
    };
    setSchedule(updated);
  };

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-center">Spa Cinq Mondes Scheduler</h1>

      {/* Add Colleague */}
      <div className="p-4 rounded-2xl shadow bg-white space-y-4">
        <h2 className="text-xl font-semibold">Add a Colleague</h2>

        <input
          type="text"
          placeholder="Colleague name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full p-2 rounded-xl border"
        />

        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="w-full p-2 rounded-xl border"
        >
          <option value="receptionist">Receptionist</option>
          <option value="masseuse">Masseuse</option>
          <option value="esthetician">Esthetician</option>
        </select>

        {/* Days Off */}
        <div>
          <p className="font-medium mb-2">Fixed Days Off:</p>
          <div className="grid grid-cols-7 gap-2">
            {days.map((day) => (
              <button
                key={day}
                type="button"
                onClick={() => toggleDayOff(day)}
                className={`p-2 rounded-xl border text-sm font-medium transition-colors ${
                  daysOff.includes(day)
                    ? "bg-red-500 text-white border-red-600"
                    : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                }`}
              >
                {day}
              </button>
            ))}
          </div>
        </div>

        {/* Hours */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="font-medium mb-1 text-sm">Max Daily Hours</p>
            <input
              type="number"
              value={maxDailyHours}
              onChange={(e) => setMaxDailyHours(Number(e.target.value))}
              className="p-2 rounded-xl border w-full"
            />
          </div>

          <div>
            <p className="font-medium mb-1 text-sm">Max Weekly Hours</p>
            <input
              type="number"
              value={maxWeeklyHours}
              onChange={(e) => setMaxWeeklyHours(Number(e.target.value))}
              className="p-2 rounded-xl border w-full"
            />
          </div>
        </div>

        {/* Min Rest */}
        <div>
          <p className="font-medium mb-1 text-sm">Minimum Rest Between Shifts (hours)</p>
          <input
            type="number"
            value={minRest}
            onChange={(e) => setMinRest(Number(e.target.value))}
            className="p-2 rounded-xl border w-full"
          />
        </div>

        {/* Preferences */}
        <textarea
          placeholder="Employee preferences..."
          value={preferences}
          onChange={(e) => setPreferences(e.target.value)}
          className="w-full p-2 rounded-xl border"
        ></textarea>

        <button
          onClick={addColleague}
          className="w-full p-2 rounded-xl bg-black text-white"
        >
          Add
        </button>
      </div>

      {/* Colleague List */}
      <div className="p-4 rounded-2xl shadow bg-white space-y-4">
        <h2 className="text-xl font-semibold">Colleague List</h2>
        {colleagues.length === 0 ? (
          <p className="text-gray-500">No colleagues added yet.</p>
        ) : (
          <ul className="space-y-3">
            {colleagues.map((c, index) => (
              <li key={index} className="p-3 rounded-xl border space-y-1">
                <div className="flex justify-between">
                  <span className="font-medium">{c.name}</span>
                  <span className="text-sm text-gray-600">{c.role}</span>
                </div>
                <p className="text-sm">
                  Days Off: {Array.isArray(c.daysOff) && c.daysOff.length ? c.daysOff.join(", ") : "None"}
                </p>
                <p className="text-sm">Daily Max: {c.maxDailyHours}h — Weekly Max: {c.maxWeeklyHours}h</p>
                <p className="text-sm">Min Rest: {c.minRest}h</p>
                <p className="text-sm text-gray-600 italic">Preferences: {c.preferences || "None"}</p>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Manual Weekly Schedule */}
      <div className="p-4 rounded-2xl shadow bg-white space-y-4">
        <h2 className="text-xl font-semibold">Manual Weekly Schedule</h2>

        <p className="text-gray-600 mb-4">Drag a colleague into a time slot</p>

        <div className="grid grid-cols-7 gap-2 text-center text-sm font-medium">
          {days.map((d) => (
            <div key={d}>{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2">
          {days.map((day) => (
            <div
              key={day}
              className="border rounded-xl p-2 min-h-[120px] bg-gray-50"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                const colName = e.dataTransfer.getData("colleague");
                handleDrop(day, colName);
              }}
            >
              <p className="text-xs text-gray-500 mb-2">{day}</p>
              <div className="space-y-1 text-xs text-left">
                {(schedule[day] || []).map((a, i) => (
                  <div key={i} className="p-1 rounded bg-green-200 border text-green-900">{a.name}</div>
                ))}

                {!(schedule[day] || []).length && (
                  <p className="text-gray-400">(Drop here)</p>
                )}
              </div>
            </div>
          ))}
        </div>

        <div>
          <h3 className="font-semibold mb-2">Drag a Colleague:</h3>
          <div className="flex flex-wrap gap-2">
            {colleagues.map((c, i) => (
              <div
                key={i}
                draggable
                onDragStart={(e) => e.dataTransfer.setData("colleague", c.name)}
                className="p-2 rounded-xl border bg-gray-50 cursor-grab"
              >
                {c.name}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
