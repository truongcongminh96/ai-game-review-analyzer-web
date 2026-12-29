import {useEffect, useRef, useState} from 'react';
import {
    CheckOutlined, CloseOutlined, GiftFilled, HomeFilled, ProfileFilled, SettingFilled, TrophyFilled,
} from '@ant-design/icons';
import {servers} from '../data/mock/gameOps';
import {useGameOps} from '../hooks/useGameOps';
import '@fontsource/lobster/latin-400.css';
import '@fontsource/lobster/vietnamese-400.css';
import '@fontsource/noto-serif/latin-700.css';
import '@fontsource/noto-serif/vietnamese-700.css';
import './eventPage.css';

const tabs = [
    {name: 'Bảo rương', icon: <GiftFilled />},
    {name: 'Xếp hạng', icon: <TrophyFilled />},
    {name: 'Thể lệ', icon: <ProfileFilled />},
];

const gifts = [
    {cell: 0, name: 'Ngọc bội', amount: 1},
    {cell: 1, name: 'Kim nguyên bảo', amount: 50},
    {cell: 2, name: 'Bí kíp', amount: 3},
    {cell: 3, name: 'Linh đan', amount: 5},
    {cell: 5, name: 'Hàn Băng Kiếm', amount: 1},
    {cell: 8, name: 'Thanh Vân Phiến', amount: 1},
];

const rankings = [
    ['Mặc Phong', 'Tử Yên', 'Nguyệt Ảnh', 'Vô Trần', 'Bạch Vũ'],
    ['Lạc Thủy', 'Vô Tâm', 'Huyền Vũ', 'Tần Vân', 'Độc Cô'],
    ['Lăng Tiêu', 'Nhất Kiếm', 'Đan Thanh', 'An Nhiên', 'Tiểu Bạch'],
];

function Item({cell}: {cell: number}) {
    return <span aria-hidden="true" className="festival-item" style={{
        backgroundPosition: `${(cell % 3) * 50}% ${Math.floor(cell / 3) * 50}%`,
    }} />;
}

function EventPage() {
    const {server, selectServer, run, update, temporary} = useGameOps();
    const [tab, setTab] = useState(0);
    const [popup, setPopup] = useState<'register' | 'inventory' | 'prize' | 'item' | 'restart'>('register');
    const [selected, setSelected] = useState(gifts[0]);
    const dialog = useRef<HTMLDialogElement>(null);
    const title = run.title.trim() || server.event;
    const claimed = run.player === 'claimed';
    const registered = run.player !== 'new';
    const ended = run.stage === 'ended';
    const prize = gifts[run.giftIndex ?? 0] ?? gifts[0];
    const time = run.time || '20:00';

    useEffect(() => {
        const previous = document.title;
        document.title = title + ' · Giang Hồ Ký Sự';
        return () => { document.title = previous; };
    }, [title]);

    function open(kind: typeof popup) {
        setPopup(kind);
        dialog.current?.showModal();
    }

    function openChest() {
        if (claimed || ended) return open('inventory');
        if (!registered) return open('register');
        update({player: 'claimed', giftIndex: Math.floor(Math.random() * gifts.length)});
        open('prize');
    }

    function renderGift(gift: typeof gifts[number]) {
        return (
            <button key={gift.cell} className="festival-gift" onClick={() => {
                setSelected(gift);
                open('item');
            }}>
                <Item cell={gift.cell} />
                <span>{gift.name}</span>
            </button>
        );
    }

    const pickup = popup === 'item' ? selected : prize;

    return (
        <main className="festival" lang="vi">
            <div className="festival-scene">
                <header className="festival-top">
                    <a className="festival-logo" href="#" aria-label="Giang Hồ Ký Sự – Trang chủ">
                        Giang Hồ <span>Ký Sự</span>
                    </a>
                    <nav aria-label="Điều hướng sự kiện">
                        <a href="#"><HomeFilled /> Trang chủ</a>
                        <a href="#game-ops"><SettingFilled /> Vận hành</a>
                    </nav>
                </header>
                <div className="festival-title">
                    <div className="festival-flourish">Võ Lâm Đại Hội</div>
                    <h1 className={title.length > 22 ? 'festival-long' : undefined}>{title}</h1>
                    <p>{ended ? 'Sự kiện đã kết thúc' : `Thứ Bảy hằng tuần · ${time}`}</p>
                </div>

                <div className="festival-stage">
                    <aside className="festival-paper festival-character">
                        <div className="festival-portrait" aria-hidden="true" />
                        <div className="festival-player">
                            <h2>Thanh Trúc</h2>
                            <p>Đường Môn · Cấp 89</p>
                            <select aria-label="Máy chủ" value={server.id} onChange={event => {
                                const next = servers.find(item => item.id === event.target.value);
                                if (next) selectServer(next);
                            }}>
                                {servers.map(item => (
                                    <option key={item.id} value={item.id}>{item.id} · {item.name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="festival-actions">
                            <button className="festival-cta" onClick={() => open('register')} disabled={registered || ended}>
                                {registered ? <><CheckOutlined /> Đã đăng ký</> : ended ? 'Đã kết thúc' : 'Đăng ký ngay'}
                            </button>
                            <button className="festival-link" onClick={() => open('inventory')}>Quà của tôi</button>
                        </div>
                    </aside>

                    <section className="festival-board" aria-label="Hoạt động sự kiện">
                        <div className="festival-tabs" role="group" aria-label="Nội dung">
                            {tabs.map(({name, icon}, index) => (
                                <button key={name} aria-pressed={tab === index} onClick={() => setTab(index)}>
                                    {icon} {name}
                                </button>
                            ))}
                        </div>
                        <div className="festival-paper festival-content">
                            {tab === 0 && (
                                <>
                                    <h2 className="festival-flourish">Rương kỳ ngộ</h2>
                                    <div className="festival-loot">
                                        <div>{gifts.slice(0, 3).map(renderGift)}</div>
                                        <div className="festival-center">
                                            <button className="festival-chest" onClick={openChest} aria-label="Xem bảo rương">
                                                <Item cell={claimed ? 7 : 4} />
                                            </button>
                                            <button className="festival-cta" onClick={openChest}>
                                                {claimed || ended ? 'Quà của tôi' : 'Mở rương'}
                                            </button>
                                            <p role="status">{claimed ? 'Đã nhận quà' : ended ? 'Đã kết thúc' :
                                                registered ? 'Còn 1 lượt mở' : 'Đăng ký nhận 1 lượt mở'}</p>
                                        </div>
                                        <div>{gifts.slice(3).map(renderGift)}</div>
                                    </div>
                                </>
                            )}
                            {tab === 1 && (
                                <>
                                    <h2 className="festival-flourish">Bảng xếp hạng</h2>
                                    <table>
                                        <caption>{server.name} · Điểm thi đấu mô phỏng</caption>
                                        <thead><tr><th>Hạng</th><th>Nhân vật</th><th>Điểm</th></tr></thead>
                                        <tbody>
                                            {rankings[servers.indexOf(server)].map((name, index) => (
                                                <tr key={name}>
                                                    <td>{index + 1}</td><td>{name}</td>
                                                    <td>{[986, 920, 884, 813, 762][index]}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </>
                            )}
                            {tab === 2 && (
                                <>
                                    <h2 className="festival-flourish">Thể lệ sự kiện</h2>
                                    <div className="festival-rules">
                                        <p><b>Thời gian</b>Thứ Bảy lúc {time} tại máy chủ {server.name}.</p>
                                        <p><b>Thi đấu</b>{server.rules}</p>
                                        <p><b>Thưởng giải</b>{run.reward.trim() || server.reward}.</p>
                                        <p><b>Quà đăng ký</b>Mỗi nhân vật được mở rương một lần trên mỗi máy chủ.
                                            Chọn vật phẩm để xem số lượng có thể nhận.</p>
                                    </div>
                                </>
                            )}
                        </div>
                    </section>
                </div>
                <footer>
                    <span>{temporary ? 'Bản thử không lưu tiến độ' : 'Bản demo · Quà tặng mô phỏng'}</span>
                    {registered && <button onClick={() => open('restart')}>Chơi lại</button>}
                </footer>
            </div>

            <dialog ref={dialog} className="festival-paper festival-dialog" aria-labelledby="festival-dialog-title">
                <button className="festival-close" aria-label="Đóng" onClick={() => dialog.current?.close()}><CloseOutlined /></button>
                <h2 id="festival-dialog-title">{{
                    register: 'Ghi danh thi đấu', prize: 'Chúc mừng thiếu hiệp', inventory: 'Quà của tôi',
                    item: 'Vật phẩm trong rương', restart: 'Chơi lại bản demo?',
                }[popup]}</h2>
                {popup === 'register' ? (
                    <>
                        <p><b>Thanh Trúc · {server.name}</b></p>
                        <p>{title} · Thứ Bảy lúc {time}</p>
                        <p>{server.rules}</p>
                        <button className="festival-cta" onClick={() => {
                            update({player: 'registered'});
                            setTab(0);
                            dialog.current?.close();
                        }}>Xác nhận đăng ký</button>
                    </>
                ) : popup === 'restart' ? (
                    <>
                        <p>Xóa lượt đăng ký và quà mô phỏng của Thanh Trúc tại {server.name}.</p>
                        <button className="festival-cta" onClick={() => {
                            update({player: 'new', giftIndex: 0});
                            setTab(0);
                            dialog.current?.close();
                        }}>Chơi lại</button>
                    </>
                ) : (
                    <>
                        {claimed || popup === 'item' ? (
                            <>
                                <Item cell={pickup.cell} />
                                <p><b>{pickup.name} × {pickup.amount}</b></p>
                            </>
                        ) : <p>Bạn chưa nhận quà trên máy chủ {server.name}.</p>}
                        <button className="festival-cta" onClick={() => dialog.current?.close()}>Đóng</button>
                    </>
                )}
            </dialog>
        </main>
    );
}

export default EventPage;
