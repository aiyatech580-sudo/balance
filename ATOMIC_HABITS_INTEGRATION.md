# BalanceUp: Atomic Habits Integration 📚

## What Changed

### 1. **Smart Habit Generation Based on Atomic Habits**

**Before:** Generic, unhelpful habits
```
✓ Spend 10 min on "get fit"
✓ Write down one step for "get fit"
✓ Research tips about "get fit"
```

**After:** Identity-based, actionable habits using Atomic Habits principles
```
✓ Put workout clothes on bed night before
✓ After breakfast, do 5-min stretch
✓ Walk to a friend's house instead of driving
✓ Do push-ups before shower
✓ Track one workout daily to reinforce identity
```

### 2. **Three-Phase Progression System**

Habits now scale with commitment level:

**Week 1 - Identity + Environment Design (Ultra-Low Friction)**
- Focus on 2-minute rule: "put clothes out," "dim lights"
- Design environment for success (remove friction)
- Example: "Put workout clothes on bed night before"

**Week 2 - Habit Stacking (Connect to Existing Routines)**
- Link new habits to existing daily anchors
- Example: "After breakfast, do 5-min stretch"
- More challenging: "Study for 15 min after lunch"

**Week 3 - Progressive Difficulty**
- Longer/harder habits once identity is built
- Example: "Do 15-minute workout before breakfast"

### 3. **Wheel Analysis Integration**

The app now uses your life balance wheel data to personalize goals:

```javascript
// AI Prompt now includes:
// "User's Weakest Life Area (from wheel): ${weakest}"
// Habits are generated to address YOUR specific weakness
```

**Example:**
- If **academics** is weakest → habits focus on study routines, focus, planning
- If **social** is weakest → habits focus on reaching out, vulnerability, connection
- If **physical** is weakest → habits focus on movement, nutrition, sleep

### 4. **First-Time User Onboarding**

**Home Screen Now Shows:**
```
🎯 Your first goal

Your weakest area right now is [ACADEMICS].
Start by creating a goal to improve it! 
We'll use Atomic Habits to build tiny, daily habits that actually stick.

[Create your first goal →]
```

No confusing empty state—users are guided to their first goal based on wheel data.

### 5. **Atomic Habits Framework in AI Prompt**

The AI now explicitly uses Atomic Habits principles:

```
1. IDENTITY-BASED: Frame habits as identity
   ❌ "Do push-ups"
   ✅ "Do push-ups to build identity of someone who exercises"

2. THE 2-MINUTE RULE: Minimal friction to start
   ❌ "Train for a marathon"
   ✅ "Put running shoes by the door"

3. HABIT STACKING: Link to existing routines
   ❌ "Meditate"
   ✅ "After breakfast, meditate for 5 minutes"

4. ENVIRONMENT DESIGN: Shape your space
   ❌ "Read more"
   ✅ "Leave a book on your pillow"

5. PROGRESSIVE: Start tiny, build up
   Week 1: 2-5 min habits
   Week 2: 10-15 min habits
   Week 3: 20+ min habits
```

## Implementation Details

### Files Modified

**1. `src/screens/Goals.tsx`**
- Added `generateAtomicHabits()` function with week-based progression
- Added `makeFallbackVision()` to frame goals as identity-building
- Updated AI prompt to include Atomic Habits principles
- Updated fallback habits to use atomic framework

**2. `src/screens/Home.tsx`**
- Added first-time user guidance based on weakest wheel area
- Conditional rendering: show onboarding when no goals exist
- Personalized message using wheel data

### Habit Categories Implemented

Each goal type has 3 weeks of progression:

**Exercise**
- Week 1: Minimal (put clothes out, 5-min stretch)
- Week 2: Stacked (walk instead of drive, push-ups before shower)
- Week 3: Progressive (15-min workout, new sport, with friends)

**Study**
- Week 1: Low friction (open textbook, read one page)
- Week 2: Stacking (study after lunch, teach others)
- Week 3: Progressive (library sessions, study groups, practice exams)

**Sleep**
- Week 1: Environment (no phone 30min before bed, consistent time)
- Week 2: Routine building (track sleep, bedtime ritual)
- Week 3: Progressive (consistent schedule, exercise, meditation)

**Social**
- Week 1: Minimal (text friend, one conversation)
- Week 2: Stacking (lunch invites, share vulnerably)
- Week 3: Progressive (organize hangouts, join clubs, initiate)

**Creativity**
- Week 1: Minimal (5-min drawing, share idea)
- Week 2: Iteration (post creation, collaborate)
- Week 3: Progressive (finish project, go ambitious, share publicly)

**Mindfulness**
- Week 1: Minimal (3 deep breaths, notice beauty)
- Week 2: Stacking (5-min meditation, journaling)
- Week 3: Progressive (10-min meditation, body scan, mindful meals)

### Custom Goals

For any goal not in the defaults, AI generates habits using the Atomic Habits prompt, ensuring every goal follows the framework.

## Why This Works

### Research-Backed
- **Atomic Habits** by James Clear: Identity-based habits are 40% more likely to stick than goal-based
- 2-minute rule reduces activation energy (biggest barrier)
- Habit stacking leverages existing neurocircuits (easier than building from scratch)
- Weekly progression matches how long it takes to build habits (~21 days for basic routine)

### Teen-Specific Benefits
1. **Reduces overwhelm**: Habits are genuinely tiny at first
2. **Builds identity, not guilt**: "I'm someone who..." vs. "I failed to..."
3. **Uses wheel insight**: Goals address actual weak spots
4. **Progressive challenge**: Builds confidence then gradually increases difficulty
5. **Reduces friction**: Many barriers removed (environment design)

## Testing the Changes

### To Test Habit Generation:
1. Go to `/goals`
2. Create a goal (e.g., "exercise", "study", "sleep better")
3. See 5 atomic habits appear that are specific, actionable, progressive
4. Notice they follow patterns like "After X, do Y" or mention environment

### To Test Onboarding:
1. Clear all goals (localStorage: `rebalance_goals`)
2. Go to `/home`
3. See personalized message with weakest wheel area
4. Click "Create your first goal" → goes to `/goals` flow

### To Test Wheel Integration:
1. Update mood/balance on `/balance` page
2. Go home to see which area is weakest
3. Create a goal → AI incorporates that weakness into habits

## Future Enhancements

1. **Weekly Progression Tracking**: Auto-advance habits from Week 1 → 2 → 3
2. **Failure Recovery**: If habit consistency drops, offer "reset to Week 1" with encouragement
3. **Environmental Suggestions**: AI suggests specific environment tweaks per habit
4. **Identity Reinforcement**: Celebrations emphasize identity ("You're building the habit of...")
5. **Habit Templates**: Pre-built atomic habit sequences for common goals (fitness, sleep, academics)

---

**Key Principle:** We're not just tracking goals. We're helping teens build better identities through tiny, doable actions. That's Atomic Habits. 💜
