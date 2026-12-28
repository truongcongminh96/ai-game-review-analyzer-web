type Theme = {
    topic: string;
    praise: string;
    issue: string;
    positive: string;
    negative: string;
};

type Profile = {
    positive: number;
    neutral: number;
    themes: Theme[];
};

function theme(topic: string, praise: string, issue: string, positive: string, negative: string): Theme {
    return {topic, praise, issue, positive, negative};
}

export const profiles: Record<string, Profile> = {
    '1245620': {
        positive: 82,
        neutral: 9,
        themes: [
            theme('Exploration', 'Hidden routes', 'Unclear directions',
                'I found a whole valley by taking a lift under a well.', 'I lost the thread of a quest after one vague hint about a road.'),
            theme('Combat', 'Build variety', 'Input delay',
                'Switching from a shield to twin blades changed how I approach every duel.', 'My roll sometimes came out a beat after I released the button.'),
            theme('Bosses', 'Readable attacks', 'Damage spikes',
                'Learning the windup on that hammer swing made my last win feel earned.', 'A single hit wiped out my entire health bar late in the game.'),
            theme('World design', 'Landmarks', 'Repeated caves',
                'I could pick out the castle from miles away and ride all the way there.', 'The last three catacombs looked so similar I kept checking my map.'),
            theme('Performance', 'Fast loading', 'Frame drops',
                'I was back at the fog gate seconds after each defeat.', 'The frame rate dipped every time I crossed the field on horseback.'),
        ],
    },
    '1091500': {
        positive: 78,
        neutral: 11,
        themes: [
            theme('Story', 'Character writing', 'Rushed ending',
                'I kept checking my phone for another message from my favorite character.', 'The final choice felt rushed after a long stretch of quiet conversations.'),
            theme('Night City', 'Street atmosphere', 'Empty interiors',
                'I walked home in the rain just to watch the neon reflections.', 'Most of the shops on my street had locked doors.'),
            theme('Builds', 'Hacking options', 'Upgrade costs',
                'I cleared a warehouse by jumping between security cameras.', 'I spent two gigs worth of credits on one tiny implant upgrade.'),
            theme('Driving', 'Bike handling', 'Traffic bugs',
                'Weaving a motorcycle through downtown traffic felt effortless.', 'Cars kept spawning across my lane during the chase.'),
            theme('Visuals', 'Lighting', 'Texture pop-in',
                'The sunset over the industrial district made me stop for a photo.', 'Street signs stayed blurry until I was standing right under them.'),
        ],
    },
    '1086940': {
        positive: 94,
        neutral: 3,
        themes: [
            theme('Choices', 'Lasting consequences', 'Unclear outcomes',
                'A stranger I rescued in the first act turned up hours later to help me.', 'A harmless dialogue option unexpectedly turned the whole camp hostile.'),
            theme('Companions', 'Party dialogue', 'Missed conversations',
                'My party argued about a decision I thought they had forgotten.', 'Several camp conversations vanished when I advanced the main quest.'),
            theme('Tactics', 'Creative encounters', 'Slow enemy turns',
                'I won a fight by cutting a rope and dropping a chandelier.', 'I waited ages for a room of enemies to finish moving.'),
            theme('Co-op', 'Shared storytelling', 'Split attention',
                'My friend talked our way out of the fight while I hid on the roof.', 'I missed important dialogue while my friend explored another room.'),
            theme('Progression', 'Class freedom', 'Inventory sorting',
                'I rebuilt my bard as a spellcasting swordsman in a single visit to camp.', 'Moving gear between party members took far too many clicks.'),
        ],
    },
    '1145360': {
        positive: 96,
        neutral: 2,
        themes: [
            theme('Combat', 'Responsive dashes', 'Visual clutter',
                'I could dash between arrows and land a hit before the next volley.', 'I lost sight of incoming attacks behind all the bright effects.'),
            theme('Story', 'New dialogue', 'Slow story triggers',
                'Someone at home always had a new comment about my last escape attempt.', 'I had to repeat several runs waiting for one conversation to trigger.'),
            theme('Boons', 'Power combinations', 'Random rewards',
                'A lightning boon turned my weak shield throw into a room clearer.', 'The god I needed never appeared during my last few runs.'),
            theme('Replay value', 'Weapon variety', 'Repeated rooms',
                'Swapping the bow for the fists made the next escape feel fresh.', 'I saw the same chamber layout three times in one evening.'),
            theme('Music', 'Boss soundtrack', 'Audio balance',
                'I stayed in the arena to hear the guitar build up during the fight.', 'I struggled to hear the voice lines over the battle music.'),
        ],
    },
    '553850': {
        positive: 72,
        neutral: 14,
        themes: [
            theme('Teamwork', 'Squad rescues', 'Friendly fire',
                'My squad held the landing pad long enough for me to crawl aboard.', 'A teammate dropped an airstrike on us just before extraction.'),
            theme('Weapons', 'Heavy weapons', 'Balance changes',
                'The recoil on the autocannon makes every shot feel powerful.', 'My favorite rifle suddenly needed a full magazine for a basic enemy.'),
            theme('Multiplayer', 'Quick matchmaking', 'Disconnects',
                'I joined a full squad before I finished picking my gear.', 'I disconnected at extraction and lost a full mission of rewards.'),
            theme('Missions', 'Last-minute escapes', 'Repetitive objectives',
                'We sprinted through smoke and made the shuttle with seconds to spare.', 'Three consecutive missions sent us to activate identical terminals.'),
            theme('Stratagems', 'Orbital strikes', 'Long cooldowns',
                'One perfectly timed orbital strike cleared the entire ridge.', 'I spent half the defense waiting for my support gear to recharge.'),
        ],
    },
    '367520': {
        positive: 91,
        neutral: 5,
        themes: [
            theme('Exploration', 'Connected paths', 'Getting lost',
                'A shortcut brought me back to a crossroads I recognized from hours ago.', 'I wandered around the same tunnels for an hour looking for a map.'),
            theme('Art', 'Hand-drawn scenery', 'Low visibility',
                'I kept stopping to look at the layers of leaves behind the platforms.', 'Dark foreground shapes hid several of the spikes I landed on.'),
            theme('Difficulty', 'Skill progression', 'Long retries',
                'I finally beat a boss without taking a hit after learning its rhythm.', 'The walk from the nearest bench made each failed attempt exhausting.'),
            theme('Sound', 'Atmospheric score', 'Quiet cues',
                'The piano under the sound of rain made the city feel lonely.', 'I could barely hear an enemy winding up behind me.'),
            theme('Movement', 'Precise jumps', 'Late traversal tools',
                'Chaining nail bounces across spikes felt incredibly precise.', 'I spent hours revisiting ledges before unlocking the jump I needed.'),
        ],
    },
};
