import {CheckSquareOutlined, TrophyOutlined} from '@ant-design/icons';
import {checks, type Server} from '../../data/mock/gameOps';
import type {EventRun} from '../../hooks/useGameOps';

type EventProps = {
    server: Server;
    run: EventRun;
    update: (changes: Partial<EventRun>) => void;
    onBack: () => void;
};

function GameEvent({server, run, update, onBack}: EventProps) {
    const {title, time, reward, checked, stage, round} = run;
    const draft = stage === 'draft';
    const ended = stage === 'ended';
    const ready = title.trim() && time && reward.trim() && checked.every(Boolean);
    const participants = server.players[round - 1] ?? 0;
    const rate = Math.round(participants / server.target * 100);
    const recommendation = participants >= server.target
        ? 'Đạt mục tiêu. Khảo sát người tham gia trước khi mở rộng sang máy chủ khác.'
        : 'Chưa đạt mục tiêu. Hỏi các bang chưa tham dự về khung giờ và điều kiện đăng ký.';
    const report = [
        'GIANG HỒ KÝ SỰ — BÁO CÁO SỰ KIỆN (DỮ LIỆU GIẢ LẬP)',
        server.id + ' · ' + server.name,
        title + ' · Thứ Bảy, ' + time,
        server.rules,
        'Phần thưởng: ' + reward,
        `Tham gia: ${participants} người / mục tiêu ${server.target} người (${rate}%)`,
        recommendation,
    ].join('\n');

    function edit(changes: Partial<EventRun>) {
        update({...changes, checked: checks.map(() => false)});
    }

    function downloadReport() {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(new Blob([report], {type: 'text/plain;charset=utf-8'}));
        link.download = `event-${server.id}.txt`;
        link.click();
        window.setTimeout(() => URL.revokeObjectURL(link.href), 10000);
    }

    return (
        <div className="ops-grid">
            <article className="workspace-panel">
                <h2><TrophyOutlined /> Võ Lâm Đại Hội
                    <small>{{draft: 'Bản nháp', live: 'Đang diễn ra', ended: 'Đã kết thúc'}[stage]}</small>
                </h2>
                <div className="ops-body ops-config">
                    <label>Tên sự kiện
                        <input maxLength={48} required readOnly={!draft} value={title}
                            onChange={event => edit({title: event.target.value})} />
                    </label>
                    <label>Giờ mở thứ Bảy
                        <input type="time" required readOnly={!draft} value={time}
                            onChange={event => edit({time: event.target.value})} />
                    </label>
                    <label>Phần thưởng
                        <input maxLength={100} required readOnly={!draft} value={reward}
                            onChange={event => edit({reward: event.target.value})} />
                    </label>
                    <div>
                        <strong>Thể lệ · {server.name}</strong>
                        <p>{server.rules}</p>
                    </div>
                </div>
            </article>
            <article className="workspace-panel">
                <h2><CheckSquareOutlined /> {draft ? 'Kiểm tra trước khi mở' : ended ? 'Báo cáo sự kiện' : 'Lượt tham gia'}</h2>
                <div className="ops-body ops-checklist">
                    {draft ? (
                        <>
                            <strong>Mục tiêu · {server.target} người tham gia</strong>
                            {checks.map((item, index) => (
                                <label key={item}>
                                    <input type="checkbox" checked={checked[index]} onChange={() =>
                                        update({checked: checked.map((value, i) => i === index ? !value : value)})} />
                                    {item}
                                </label>
                            ))}
                            <small>Điền đủ các trường và xác nhận cả 3 mục. Khi sửa cấu hình, bạn cần kiểm tra lại.</small>
                            <button className="lab-primary" disabled={!ready}
                                onClick={() => update({stage: 'live', round: 1})}>Mở sự kiện mô phỏng →</button>
                        </>
                    ) : (
                        <>
                            <div aria-live="polite">
                                <strong className="ops-count">{participants} / {server.target}</strong> người
                                <progress aria-label="Tiến độ tham gia" value={Math.min(100, rate)} max={100} />
                                {rate}% mục tiêu · {round}/{server.players.length} đợt tham gia
                            </div>
                            {ended ? (
                                <>
                                    <p>{recommendation}</p>
                                    <details>
                                        <summary>Xem toàn văn báo cáo</summary>
                                        <p>{report}</p>
                                    </details>
                                    <button className="lab-primary" onClick={downloadReport}>Tải báo cáo (.txt) ↓</button>
                                    <button onClick={onBack}>← Trở về vận hành</button>
                                </>
                            ) : (
                                <>
                                    {round < server.players.length && (
                                        <button className="lab-primary" onClick={() => update({round: round + 1})}>
                                            Mô phỏng đợt tiếp theo →
                                        </button>
                                    )}
                                    <button onClick={() => update({stage: 'ended'})}>Kết thúc và xem báo cáo</button>
                                </>
                            )}
                        </>
                    )}
                </div>
            </article>
        </div>
    );
}

export default GameEvent;
