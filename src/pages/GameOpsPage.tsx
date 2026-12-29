import {useState} from 'react';
import {AlertOutlined, BarChartOutlined, CustomerServiceOutlined, ReloadOutlined} from '@ant-design/icons';
import {Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis} from 'recharts';
import landscape from '../assets/game-ops.svg';
import GameEvent from '../components/game-ops/GameEvent';
import {servers, type Server} from '../data/mock/gameOps';
import {useGameOps} from '../hooks/useGameOps';
import './gameOps.css';

function ServerActivity({server}: {server: Server}) {
    const days = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
    const data = server.peaks.map((peak, index) => ({
        day: days[index],
        peak,
        fill: index === days.length - 1 ? '#46b26d' : '#202020',
    }));
    const metrics = [
        ['Chơi trong ngày', server.dau.toLocaleString('vi-VN'), 'DAU'],
        ['Online cao nhất', server.peaks.at(-1)?.toLocaleString('vi-VN'), 'CCU'],
        ['Quay lại ngày 7', server.retention + '%', 'D7'],
        ['Bang hoạt động', server.guilds, 'Guilds'],
    ];

    return (
        <div className="workspace-panel ops-activity">
            <h2><BarChartOutlined /> Hoạt động máy chủ <small>Chủ nhật</small></h2>
            <dl className="ops-metrics">
                {metrics.map(([label, value, key]) => (
                    <div key={key}>
                        <dt>{label}</dt>
                        <dd>{value} <small>{key}</small></dd>
                    </div>
                ))}
            </dl>
            <figure>
                <figcaption>CCU cao nhất từng ngày trong tuần</figcaption>
                <ResponsiveContainer width="100%" height={156} minWidth={0}>
                    <BarChart data={data} margin={{top: 6, right: 0, left: 0, bottom: 0}}>
                        <CartesianGrid vertical={false} strokeDasharray="3 3" />
                        <XAxis dataKey="day" tickLine={false} fontSize={12} />
                        <YAxis width={38} tickLine={false} axisLine={false} fontSize={12} />
                        <Tooltip cursor={{fill: '#f4f4f4'}} isAnimationActive={false} />
                        <Bar dataKey="peak" name="CCU" maxBarSize={42} isAnimationActive={false} />
                    </BarChart>
                </ResponsiveContainer>
            </figure>
        </div>
    );
}

function GameOpsPage() {
    const {server, selectServer, run, update, temporary, reset} = useGameOps();
    const [showEvent, setShowEvent] = useState(false);
    const ticketSteps = ['Tiếp nhận', 'Chuyển kỹ thuật', 'Xác nhận & đóng'];
    const eventAction = {draft: 'Lên kế hoạch', live: 'Theo dõi', ended: 'Xem báo cáo'};

    function changeView(event: boolean) {
        setShowEvent(event);
        window.scrollTo({top: 0, behavior: 'instant'});
    }

    return (
        <section className="lab-page game-ops" lang="vi">
            <header className="ops-hero">
                <div>
                    <h1>Game Ops</h1>
                    <p>Giang Hồ Ký Sự · Mô phỏng vận hành MMORPG</p>
                </div>
                <a className="ops-preview" href="#event">
                    <img src={landscape} alt="" />
                    Xem trang sự kiện →
                </a>
            </header>
            <div className="ops-controls">
                <div role="group" aria-label="Chế độ xem">
                    <button aria-pressed={!showEvent} onClick={() => changeView(false)}>Vận hành</button>
                    <button aria-pressed={showEvent} onClick={() => changeView(true)}>Sự kiện</button>
                </div>
                <select aria-label="Máy chủ" value={server.id} onChange={event => {
                    const selected = servers.find(item => item.id === event.target.value);
                    if (selected) selectServer(selected);
                }}>
                    {servers.map(item => (
                        <option key={item.id} value={item.id}>{item.id} · {item.name}</option>
                    ))}
                </select>
                <button className="ops-reset" title="Đặt lại máy chủ này" onClick={() => {
                    if (window.confirm(`Đặt lại sự kiện và phiếu hỗ trợ của ${server.name} về trạng thái ban đầu?`)) {
                        reset();
                        changeView(false);
                    }
                }}><ReloadOutlined /> Đặt lại</button>
            </div>
            {temporary && <p role="status">Trình duyệt không lưu được thay đổi. Tiến độ chỉ giữ khi đang mở trang này.</p>}
            {showEvent ? (
                <GameEvent server={server} run={run} update={update} onBack={() => changeView(false)} />
            ) : (
                <>
                    <div className="ops-grid">
                        <ServerActivity server={server} />
                        <article className="workspace-panel ops-alert">
                            <h2><AlertOutlined /> Cần chú ý</h2>
                            <div className="ops-body">
                                <h3>{server.headline}</h3>
                                <p>{server.observation}</p>
                                <p>{server.suggestion}</p>
                                <button className="lab-primary" onClick={() => changeView(true)}>
                                    {eventAction[run.stage]} · {run.title.trim() || server.event} →
                                </button>
                            </div>
                        </article>
                    </div>
                    <article className="workspace-panel">
                        <h2><CustomerServiceOutlined /> Hỗ trợ người chơi
                            <small>{['Mới', 'Đang xác minh', 'Chờ kiểm tra', 'Đã đóng'][run.ticket]}</small>
                        </h2>
                        <div className="ops-ticket ops-body">
                            <div aria-live="polite">
                                <strong>{server.incident}</strong>
                                {run.ticket >= 1 && <p>{server.evidence}</p>}
                                {run.ticket >= 2 && <p>{server.resolution}</p>}
                                {run.ticket === 3 && <p>Đã xác nhận kết quả và thông báo cho người chơi trong mô phỏng.</p>}
                            </div>
                            {run.ticket < ticketSteps.length && (
                                <button onClick={() => update({ticket: run.ticket + 1})}>{ticketSteps[run.ticket]} →</button>
                            )}
                        </div>
                    </article>
                </>
            )}
        </section>
    );
}

export default GameOpsPage;
