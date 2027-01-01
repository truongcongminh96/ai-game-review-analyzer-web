import {useEffect, useRef, useState} from 'react';
import {
    CloseOutlined, GiftFilled, HeartFilled, HomeFilled, MailFilled, MutedFilled, NotificationFilled, SoundFilled,
} from '@ant-design/icons';
import idol from '../assets/nhi/idol.webp';
import crowd from '../assets/nhi/crowd.webp';
import cheerSound from '../assets/nhi/cheer.mp3';
import '@fontsource-variable/baloo-2';
import '@fontsource-variable/nunito';
import './nhiPage.css';

const chants = [
    'Nhi ơiiii!',
    'Một Min bằng mười nghìn fan!',
    'Khàn rồi, hét tiếp!',
    'Hàng xóm cũng thuộc tên Nhi!',
    'Bể loa rồi Nhi ơi!!!',
];

type Surprise = 'letter' | 'ticket' | 'gift';

function SurpriseContent({kind}: {kind: Surprise}) {
    if (kind === 'letter') {
        return (
            <>
                <h2 id="nhi-title">Min gửi Phương Nhi</h2>
                <p>Cảm ơn Nhi vì lá thư đầu năm đầy ấm áp này nhé. Đọc từng dòng mà Min thấy mình thật may mắn vì
                    trên một chặng đường không mấy dễ dàng, vẫn có một người bạn luôn lắng nghe, thấu hiểu và dành
                    cho Min những điều tử tế như vậy.</p>
                <p>Nhi cảm ơn Min vì đã chọn ở lại, nhưng Min cũng muốn cảm ơn Nhi vì đã xuất hiện. Có lẽ tuổi tác
                    chưa bao giờ là khoảng cách khi hai người đủ chân thành để thấu hiểu nhau.</p>
                <p>Năm mới, Min mong Nhi luôn bình an, hạnh phúc, được yêu thương và có đủ mạnh mẽ để theo đuổi
                    những điều mình mong muốn. Hy vọng sau này, dù cuộc sống có nhiều đổi thay, chúng ta vẫn sẽ dành
                    cho nhau sự chân thành như hiện tại.</p>
                <p>Cảm ơn người bạn không tuổi của Min. Hẹn gặp nhau ở những chặng đường thật đẹp phía trước nhé!
                    🤍</p>
            </>
        );
    }

    return (
        <>
            <small>NHI LIVE! ★ {kind === 'ticket' ? 'VIP PASS' : 'QUÀ BÍ MẬT'}</small>
            <h2 id="nhi-title">{kind === 'ticket' ? 'Phương Nhi' : 'Phiếu réo Min'}</h2>
            {kind === 'ticket' ? (
                <>
                    <img className="nhi-pass-photo" src={idol} alt="" />
                    <p>Hạng vé <b>Idol duy nhất</b><br />Vị trí <b>Giữa sân khấu</b><br />Fan kiêm ban tổ chức <b>Min</b></p>
                    <p>Vé đã bán hết trong 0,01 giây.<br />Vì Min in đúng một vé.</p>
                </>
            ) : (
                <>
                    <p>Xuất trình phiếu này khi Nhi cần một đứa nghe kể chuyện, một đồng minh đi ăn
                        hoặc một fan đứng vỗ tay dù Nhi mới chỉ… bước ra cửa.</p>
                    <p>Nhắn đúng mật khẩu <b>“Alo, fan hàng ghế đầu!”</b> là được.
                        Nếu Min đang ngủ thì hệ thống sẽ tự động xử lý ngay khi Min tỉnh =)))</p>
                    <strong>Dùng vô hạn · Không hết hạn</strong>
                </>
            )}
            <div className="nhi-barcode" aria-hidden="true" />
            <small>MIN ★ NHI — 0001</small>
        </>
    );
}

function NhiPage() {
    const [cheers, setCheers] = useState(0);
    const [soundOn, setSoundOn] = useState(true);
    const [surprise, setSurprise] = useState<Surprise | null>(null);
    const dialog = useRef<HTMLDialogElement>(null);
    const audio = useRef<HTMLAudioElement>(null);
    const unlocked = cheers >= chants.length;

    useEffect(() => {
        const previous = document.title;
        document.title = 'Nhi Live! ★ Min gửi Phương Nhi';
        const player = audio.current;
        return () => {
            document.title = previous;
            player?.pause();
        };
    }, []);

    useEffect(() => {
        if (surprise) dialog.current?.showModal();
    }, [surprise]);

    function cheer() {
        setCheers(count => count + 1);
        const player = audio.current;
        if (soundOn && player?.paused) {
            player.currentTime = 0;
            player.volume = 0.45;
            player.play().catch(() => setSoundOn(false));
        }
    }

    return (
        <main className="nhi" lang="vi">
            <audio ref={audio} src={cheerSound} preload="auto" />
            <header className="nhi-top">
                <div className="nhi-logo">
                    <svg viewBox="0 0 80 52" aria-hidden="true">
                        <path fill="white" d="M35 23Q13 22 2 7Q0 21 10 25Q8 33 20 35Q21 44 37 42M45 23Q67 22 78 7Q80 21 70 25Q72 33 60 35Q59 44 43 42"/>
                        <path fill="#ff5091" d="M40 48C5 27 22 1 40 18C58 1 75 27 40 48Z"/>
                        <path stroke="#fff" fill="none" d="M27 23Q29 18 33 20"/>
                    </svg>
                    Nhi Live!
                </div>
                <nav aria-label="Tiện ích">
                    <button onClick={() => setSurprise('ticket')} className="nhi-vip">
                        <svg viewBox="0 0 26 24" aria-hidden="true">
                            <path d="M2 4h22v5a3 3 0 0 0 0 6v5H2v-5a3 3 0 0 0 0-6Z" />
                            <path fill="currentColor" stroke="none" d="m13 6 2 4 4 .6-3 3 .7 4.4-3.7-2-3.7 2 .7-4.4-3-3 4-.6Z" />
                        </svg>
                        Vé VIP
                    </button>
                    <button aria-label="Âm thanh" aria-pressed={soundOn} onClick={() => {
                        audio.current?.pause();
                        setSoundOn(!soundOn);
                    }}>
                        {soundOn ? <SoundFilled /> : <MutedFilled />}
                    </button>
                    <a href="#" aria-label="Về Review Lab"><HomeFilled /></a>
                </nav>
            </header>

            <section className="nhi-stage" aria-label="Fan meeting Phương Nhi">
                <div className="nhi-poster">
                    <div className="nhi-ribbon">★ &nbsp; FAN MEETING 2027 &nbsp; ★</div>
                    <h1 data-title="Nhi ơi!">Nhi ơi!</h1>
                    <p><b>Chúc mừng năm mới!</b></p>
                </div>
                <div className="nhi-star">
                    <img src={idol} alt="Minh họa idol Nhi nháy mắt, cầm mic hồng trên sân khấu" />
                    <span className="nhi-bubble" aria-hidden="true"><HeartFilled /></span>
                    <div role="status">
                        {cheers > 0 && (
                            <span key={cheers} className="nhi-chant">{chants[(cheers - 1) % chants.length]}</span>
                        )}
                    </div>
                </div>
                <div className="nhi-controls">
                    <div className="nhi-actions">
                        <button onClick={cheer}><NotificationFilled /> Hét tên Nhi</button>
                        <button onClick={() => setSurprise('letter')}><MailFilled /> Thư của Min</button>
                    </div>
                    <div className="nhi-meter" aria-live="polite">
                        {unlocked ? (
                            <button onClick={() => setSurprise('gift')}><GiftFilled /> Mở quà bí mật</button>
                        ) : (
                            <>
                                Độ cuồng của Min
                                <span className="nhi-hearts" aria-hidden="true">
                                    {chants.map((chant, i) => <HeartFilled key={chant} className={cheers > i ? 'lit' : ''} />)}
                                </span>
                                {cheers}/{chants.length}
                            </>
                        )}
                    </div>
                </div>
                <div className="nhi-sparkles" aria-hidden="true">
                    <i>✦</i><i>✧</i><i>★</i><i>✦</i><i>✦</i><i>★</i><i>✧</i>
                </div>
            </section>
            <img key={cheers} className={cheers ? 'nhi-crowd cheering' : 'nhi-crowd'} src={crowd} alt="" />
            {cheers > 0 && (
                <div className="nhi-burst" key={'burst' + cheers} aria-hidden="true">
                    {Array.from({length: 20}, (_, i) => (
                        <i key={i} style={{left: i * 5 + '%', animationDelay: (i * 7 % 11) * 0.045 + 's'}}>
                            {i % 3 === 0 ? '★' : '♥'}
                        </i>
                    ))}
                </div>
            )}
            {surprise && (
                <dialog className={'nhi-note ' + surprise} ref={dialog} aria-labelledby="nhi-title"
                    onClose={() => setSurprise(null)}>
                    <button className="nhi-close" aria-label="Đóng" onClick={() => dialog.current?.close()}>
                        <CloseOutlined />
                    </button>
                    <SurpriseContent kind={surprise} />
                </dialog>
            )}
        </main>
    );
}

export default NhiPage;
