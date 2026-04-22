# Atomic Habits: Example AI Prompts & Responses

## How the System Works

When a user creates a goal, here's what happens behind the scenes:

### Input Example
```
User Goal: "Get fit"
User's Weakest Area: "Physical"
```

### AI Prompt Sent to Claude
```
User's Goal: "Get fit"
User's Weakest Life Area (from wheel): Physical

Design 5 ATOMIC HABITS based on these principles from "Atomic Habits":
1. IDENTITY-BASED (not goal-based): Frame habits as identity
2. THE 2-MINUTE RULE: Every habit should take 2-5 minutes minimum to start
3. HABIT STACKING: Link new habits to existing routines
4. ENVIRONMENT DESIGN: Suggest making success obvious/easy
5. PROGRESSIVE: Week 1 = tiny, Week 2 = medium, Week 3 = harder

Return ONLY valid JSON:
{
  "habits": [
    "Use format: 'After [existing habit], [new habit]' OR 'Environment: [setup]' OR '[Action] to build identity of [type of person]'",
    "habit 2",
    "habit 3",
    "habit 4",
    "habit 5"
  ],
  "days": 21,
  "vision": "Frame as identity/person you're becoming"
}

EXAMPLES:
- Goal "Exercise": ["Put workout clothes on bed night before", "After breakfast, do 5-min stretch", ...]
- Goal "Study more": ["After breakfast, open textbook for 2 min", "Study in library (environment)", ...]

Constraints:
- 5 habits max, 8 words each max
- Make them SPECIFIC to "Get fit"
- Start small (2-min rule), stack to existing routines
- Focus on identity/person becoming
- Relevant to weakest area: Physical
- Days: 14-90 (realistic)
```

---

## Example Responses

### Example 1: Goal = "Get Fit" (Physical Weakness)

**AI Response:**
```json
{
  "habits": [
    "Put workout clothes on bed night before",
    "After breakfast, do 5-minute stretch",
    "Walk instead of taking car today",
    "Do push-ups before showering",
    "Track one workout daily"
  ],
  "days": 21,
  "vision": "In 21 days, you'll be someone who moves their body daily—not through motivation, but through automatic habit."
}
```

**What Makes This Good:**
- ✅ Week 1 style: "Put clothes out" is 2-minute rule
- ✅ Environment design: Preparing clothes night before
- ✅ Specific: Not generic "exercise"
- ✅ Identity: "someone who moves their body"
- ✅ Habit stacking: "After breakfast", "Before showering"

**Expected User Journey:**
```
Week 1: All about environment + tiny actions
  Day 1: Put clothes out ✓
  Day 2: Put clothes out + 5-min stretch ✓
  Day 3-7: Repeat daily ✓
  Result: Identity starts forming, no willpower needed

Week 2: Add stacking + increase difficulty
  New: Walk instead of car (more friction removed)
  New: Push-ups before shower (ties to existing routine)
  Result: Habits feeling more automatic

Week 3: Progressive challenge
  Assume daily workout is now automatic
  Can do harder version or add new goal
  Result: Habit loop fully established
```

---

### Example 2: Goal = "Better Grades" (Academic Weakness)

**AI Response:**
```json
{
  "habits": [
    "After breakfast, review one page of notes",
    "Set phone timer for 15-min study block",
    "Complete one homework assignment daily",
    "Teach one concept to someone else",
    "Reflect: What study method worked best?"
  ],
  "days": 21,
  "vision": "In 21 days, you'll be a student who takes learning seriously—through consistent, small actions, not all-nighters."
}
```

**What Makes This Good:**
- ✅ Addresses academic weakness directly
- ✅ After breakfast = habit stacking to existing routine
- ✅ "Teach concept" = active learning (more effective than passive)
- ✅ Reflection = builds growth mindset
- ✅ Identity: "student who takes learning seriously"

**Weekly Progression:**
```
Week 1: Ultra-low friction, build identity
  Habits: Review 1 page, set timer, homework, teach, reflect
  Time: ~20-30 min/day total
  Mindset: "I'm building the identity of being a serious student"

Week 2: Increase slightly as habits automate
  Add: "Study in library" (environment change)
  Add: "Create study guide" (deeper processing)
  Time: ~30-40 min/day

Week 3: Progressive increase
  "Join study group"
  "Practice exam questions"
  "Help classmate with hard topic"
  Time: 45+ min/day
  Result: 21-day foundation built, ready to sustain or increase
```

---

### Example 3: Goal = "Better Sleep" (Wellness Goal)

**AI Response:**
```json
{
  "habits": [
    "No phone 30 minutes before bed",
    "Set consistent bedtime alarm each evening",
    "Dim room lights one hour before sleep",
    "Read for 10 minutes instead of scrolling",
    "Journal: 3 good things from today"
  ],
  "days": 21,
  "vision": "In 21 days, you'll be someone who prioritizes sleep—by designing your environment and ritual, not relying on willpower."
}
```

**Why This Works:**
- ✅ Environment-first approach (no phone, dim lights)
- ✅ Low friction: Just read instead of scroll (easy swap)
- ✅ Ritual building: Journaling triggers sleep-ready mindset
- ✅ Identity: "prioritizes sleep"
- ✅ Treats sleep as environmental + habit, not willpower

**The Smart Progression:**
```
Week 1: Environment design (foundation)
  Focus: "No phone", "Dim lights" (remove friction)
  Easy: Just stop one bad thing
  Benefit: Brain naturally winds down

Week 2: Positive ritual (add good habits)
  Focus: "Read instead of scroll"
  Benefit: Habit stacked (before bed → read)
  Psychology: Replace bad with good, not just quit

Week 3: Consolidate + optimize
  Focus: Consistent time + full ritual
  Benefit: Body clock aligns + ritual is automatic
  Result: Sleep improves, identity shifts
```

---

### Example 4: Goal = "More Social" (Social Weakness)

**AI Response:**
```json
{
  "habits": [
    "Text a friend good morning daily",
    "Say hi to one new person at school",
    "Eat lunch with someone today",
    "Share something vulnerable with friend",
    "Invite one person to hangout"
  ],
  "days": 21,
  "vision": "In 21 days, you'll be someone who builds real connections—through small, consistent acts of reaching out."
}
```

**Why This Works:**
- ✅ Identity: "someone who builds real connections"
- ✅ Progressive: Text → say hi → eat with → vulnerable → invite
- ✅ Specific: Real, doable actions (not vague "be social")
- ✅ Vulnerability: "Share something vulnerable" addresses root of isolation

**Psychology:**
```
Week 1: Low-risk social actions
  Text = safe, no rejection risk
  Say hi = small, bounded
  Benefit: Builds social confidence without overwhelm

Week 2: Increase vulnerability
  Lunch = sustained interaction
  Share vulnerable = deeper connection
  Benefit: Real friendships vs. surface connections

Week 3: Initiate
  Invite = shows you care, take action
  Benefit: Identity shift from "shy" to "connector"
```

---

## Fallback Habits (When AI Unavailable)

If Claude API fails, the app falls back to these atomic-principles-based defaults:

### Exercise (Default)
```
Week 1:
- Put workout clothes on bed night before
- Do 5-minute morning stretch
- Walk for 10 minutes after lunch

Week 2:
- Do push-ups before showering
- Walk while listening to music
- Do squats during video calls

Week 3:
- Do 15-minute workout before breakfast
- Try a new sport or class
- Exercise with a friend
```

### Study (Default)
```
Week 1:
- Open one textbook after breakfast
- Read one page of study material
- Write down 3 concepts learned

Week 2:
- Study for 15 min after lunch
- Teach someone else what you learned
- Create a quick study guide

Week 3:
- Study in a library for 1 hour
- Join a study group
- Practice past exam questions
```

### Sleep (Default)
```
Week 1:
- No phone 30 min before bed
- Set a consistent bedtime alarm
- Dim lights one hour before bed

Week 2:
- Track sleep in journal
- Do a 5-min bedtime routine
- Read instead of scrolling

Week 3:
- Sleep and wake at same time daily
- Exercise to improve sleep quality
- Meditate before bed
```

### Social (Default)
```
Week 1:
- Text a friend good morning
- Say hi to one person at school
- Spend 10 min with family

Week 2:
- Have one real conversation today
- Invite someone to lunch
- Share something vulnerable

Week 3:
- Organize a hangout
- Join a club or group
- Be the first to text
```

### Creativity (Default)
```
Week 1:
- Spend 5 min drawing or writing
- Share one creative idea
- Try a new craft for 10 min

Week 2:
- Create something and post it
- Collaborate with someone creative
- Take a photo or sketch daily

Week 3:
- Finish a creative project
- Start something ambitious
- Show your work to others
```

### Mindfulness (Default)
```
Week 1:
- Take 3 deep breaths in morning
- Notice one beautiful thing daily
- Pause before reacting to stress

Week 2:
- Do 5-min guided meditation
- Journal three good things
- Practice gratitude with family

Week 3:
- Meditate for 10 minutes
- Do a body scan before bed
- Practice mindfulness during meals
```

---

## Validation & Parsing

After AI response (or fallback), the app:

1. **Validates JSON Structure**
   ```
   ✓ habits is array of 3-5 strings
   ✓ each habit is ≤ 8 words
   ✓ days is between 14-90
   ✓ vision is non-empty string
   ```

2. **Falls Back to Fallback If Invalid**
   - If AI response is malformed → use `generateAtomicHabits()`
   - User never sees broken JSON or crashes

3. **Displays to User**
   - Shows all 5 AI suggestions
   - User can toggle which habits to include
   - Can add custom habits
   - No additional AI calls needed

---

## Testing the System

### To Test AI Integration:
```bash
cd /Users/muslimasandybay/Documents/App/rebalance
npm run dev
```

Then:
1. Go to `/goals`
2. Type in a goal (e.g., "exercise", "study", "sleep")
3. Watch habits generate in real-time
4. See Claude's Atomic Habits interpretation

### To Test Fallback:
1. Comment out `askAI()` call in Goals.tsx
2. Create a goal
3. See fallback atomic habits appear

### To Inspect Prompts:
Search for "Design 5 ATOMIC HABITS" in Goals.tsx to see exact prompt being sent.

---

## Future Enhancements

1. **Weekly Progression Auto-Advance**
   ```
   Day 7: "You're building the habit, let's increase difficulty!"
   Auto-suggest Week 2 habits, keep Week 1 as baseline
   ```

2. **Context-Aware Habits**
   ```
   Input: "Get fit" + Season = Summer
   Output: "Go to beach for beach volleyball" (context-aware)
   ```

3. **Personal History Learning**
   ```
   Input: Previous goals + completion rates
   AI learns: "This user struggles with evening habits"
   Output: "Stack all new habits to morning routines"
   ```

4. **Habit Difficulty Scoring**
   ```
   AI returns difficulty score per habit
   New users see easier ones first
   Experienced users can choose harder path
   ```

5. **Collaborative Habits**
   ```
   Input: "Get fit" + friend also wants fitness goal
   Output: Shared habits like "Exercise together 2x/week"
   ```

---

This system combines Atomic Habits science with Claude AI to create personalized, identity-based goal journeys for teens. 💜
