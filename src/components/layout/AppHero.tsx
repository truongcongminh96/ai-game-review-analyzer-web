import {env} from '../../config/env';
import controller from '../../assets/controller.png';

function AppHero() {
    return (
        <header className="workspace-heading">
            <div>
                <h1>Steam Review Analyzer</h1>
                <p>
                    {env.mockMode
                        ? 'Explore 600 simulated reviews across six games. Pick a game to see what players praise and which issues they report.'
                        : 'Find out what players love, what frustrates them, and which topics come up most in Steam reviews.'}
                </p>
            </div>
            <img src={controller} alt="" />
        </header>
    );
}

export default AppHero;
