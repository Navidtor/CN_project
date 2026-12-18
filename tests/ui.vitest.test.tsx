import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import App from '../src/App';

async function quickLogin(phone = '09123456789', otp = '1234') {
  const phoneInput = screen.getByPlaceholderText('09123456789');
  fireEvent.change(phoneInput, { target: { value: phone } });
  fireEvent.click(screen.getByRole('button', { name: /دریافت کد تایید آزمایشی/ }));
  const otpInput = screen.getByPlaceholderText('1234');
  fireEvent.change(otpInput, { target: { value: otp } });
  fireEvent.click(screen.getByRole('button', { name: /تایید و ورود به دیدبان مزایده/ }));
}

describe('Didban Mozayedeh End-to-End UI Flows', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.replaceState(null, '', '/');
    window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
  });

  afterEach(() => {
    cleanup();
  });

  it('renders RTL showcase with 4 auction packs, >= 8 vehicles, filters, and sorting', () => {
    render(<App />);
    expect(screen.getAllByText(/دیدبان مزایده/).length).toBeGreaterThan(0);
    expect(screen.getByText(/بروزرسانی نرخ‌های بازار: ۲۵ آذر ۱۴۰۵/)).toBeInTheDocument();
    expect(screen.getByText(/پکیج کامل مزایده‌ها/)).toBeInTheDocument();
    expect(screen.queryByText(/P_pack/)).not.toBeInTheDocument();
    expect(screen.getByText(/خودروهای مستندسازی‌شده \(۱۲ خودرو\)/)).toBeInTheDocument();

    // Filter by auction type: بیمه
    fireEvent.click(screen.getByRole('button', { name: /بیمه \(۳\)/ }));
    expect(screen.getByText(/خودروهای مستندسازی‌شده \(۳ خودرو\)/)).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /دنا پلاس توربو اتوماتیک آپشنال/ })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: /پژو پارس LX موتور TU5/ })
    ).not.toBeInTheDocument();

    // Filter by price range: بالای ۲.۲ میلیارد
    fireEvent.click(screen.getByRole('button', { name: /بالای ۲\.۲ میلیارد/ }));
    expect(screen.getByText(/خودروهای مستندسازی‌شده \(۱ خودرو\)/)).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /دنا پلاس توربو اتوماتیک آپشنال/ })
    ).toBeInTheDocument();

    // Reset filters and sort by price descending
    fireEvent.click(screen.getByRole('button', { name: /^همه \(۱۲\)/ }));
    fireEvent.click(screen.getByRole('button', { name: /همه قیمت‌ها/ }));
    const sortSelect = screen.getByLabelText('مرتب‌سازی');
    fireEvent.change(sortSelect, { target: { value: 'price_desc' } });
    expect(
      screen.getByRole('heading', { name: /جک S5 اتوماتیک ۲ لیتری توربو/ })
    ).toBeInTheDocument();
    expect(screen.getByText('Lot #GOV-101')).toBeInTheDocument();
    expect(screen.getByText('IKCO Pars LX • TU5')).toBeInTheDocument();
    expect(screen.queryByText(/P_pack/)).not.toBeInTheDocument();
  });

  it('matches Persian vehicle models via English digits, English trim badges, and lot codes', () => {
    render(<App />);
    const searchInput = screen.getByPlaceholderText(/جستجوی مدل/);

    fireEvent.change(searchInput, { target: { value: '206' } });
    expect(screen.getByText(/خودروهای مستندسازی‌شده \(۱ خودرو\)/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /پژو ۲۰۶ تیپ ۵ موتور TU5/ })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /پراید ۱۳۱ تیپ SE/ })).not.toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: 'QUIK-R' } });
    expect(screen.getByText(/خودروهای مستندسازی‌شده \(۱ خودرو\)/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /کوییک R دنده‌ای دو رنگ/ })).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: /پژو پارس LX موتور TU5/ })
    ).not.toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: 'Runna+' } });
    expect(screen.getByText(/خودروهای مستندسازی‌شده \(۱ خودرو\)/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /رانا پلاس پانوراما ۶ دنده/ })).toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: 'GOV-101' } });
    expect(screen.getByText(/خودروهای مستندسازی‌شده \(۱ خودرو\)/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /پژو پارس LX موتور TU5/ })).toBeInTheDocument();
  });

  it('enforces mandatory legal disclaimer, validates OTP, unlocks report with watermark, anti-copy, and <audio> WAV player', async () => {
    render(<App />);

    // Open governmental vehicle with recorded engine sound
    fireEvent.click(screen.getByRole('heading', { name: /پژو پارس LX موتور TU5/ }));
    expect(screen.getByText('Lot #GOV-101')).toBeInTheDocument();
    expect(screen.getByText('IKCO Pars LX • TU5')).toBeInTheDocument();

    // Mobile quick-jump unlock CTA is present while locked and scrolls to paywall
    const quickJumpBtn = screen.getByRole('button', { name: /انتخاب مدل و بازگشایی/ });
    const paywallEl = document.getElementById('unlock-paywall')!;
    const scrollIntoViewMock = vi.fn();
    paywallEl.scrollIntoView = scrollIntoViewMock;
    fireEvent.click(quickJumpBtn);
    expect(scrollIntoViewMock).toHaveBeenCalledTimes(1);

    const payBtn = screen.getByRole('button', {
      name: /برای فعال‌شدن پرداخت، تیک سلب مسئولیت را بزنید/,
    });
    expect(payBtn).toBeDisabled();

    // Tick mandatory legal disclaimer
    fireEvent.click(screen.getByRole('checkbox'));

    const enabledPayBtn = screen.getByRole('button', {
      name: /پرداخت .* و باز کردن گزارش/,
    });
    expect(enabledPayBtn).toBeEnabled();
    fireEvent.click(enabledPayBtn);

    // Test invalid OTP rejection first, then valid OTP 1234
    fireEvent.click(screen.getByRole('button', { name: /دریافت کد تایید آزمایشی/ }));
    fireEvent.change(screen.getByPlaceholderText('1234'), { target: { value: '9999' } });
    fireEvent.click(screen.getByRole('button', { name: /تایید و ورود به دیدبان مزایده/ }));
    expect(screen.getByText(/کد تایید نادرست است/)).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText('1234'), { target: { value: '1234' } });
    fireEvent.click(screen.getByRole('button', { name: /تایید و ورود به دیدبان مزایده/ }));

    // Payment gateway modal appears
    expect(screen.getByText(/شبیه‌ساز درگاه پرداخت امن/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /پرداخت موفق/ }));

    // Report unlocks asynchronously after 350ms gateway simulation
    expect(
      await screen.findByText(/گالری استاندارد با واترمارک پویا و ضدکپی/)
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /انتخاب مدل و بازگشایی/ })).not.toBeInTheDocument();
    expect(screen.getAllByText(/۰۹۱۲۳۴۵۶۷۸۹/).length).toBeGreaterThan(0);

    // Anti-copy contextmenu triggers protection warning toast & main/thumbnail photos use object-contain (uncropped)
    const mainPhoto = screen.getByAltText(/پژو پارس LX موتور TU5 - نمای جلو و بدنه/);
    expect(mainPhoto.className).toContain('object-contain');
    expect(screen.getByAltText('کابین و داشبورد').className).toContain('object-contain');
    expect(screen.getByText('Didban Verified')).toBeInTheDocument();
    fireEvent.contextMenu(mainPhoto);
    expect(screen.getByText(/امکان ذخیره یا کپی مستقیم تصویر به دلیل حفاظت کپی‌رایت غیرفعال است/)).toBeInTheDocument();

    // Playable <audio> WAV element + seekable waveform (click, pointer drag, keyboard) + play/pause/restart controls
    const audioEl = document.querySelector('audio');
    expect(audioEl).not.toBeNull();
    expect(audioEl?.getAttribute('src')).toBeTruthy();

    const seekSlider = screen.getByRole('slider', { name: 'نوار زمان صدای موتور' });
    seekSlider.getBoundingClientRect = () =>
      ({
        left: 100,
        right: 300,
        top: 0,
        bottom: 40,
        width: 200,
        height: 40,
        x: 100,
        y: 0,
        toJSON: () => {},
      }) as DOMRect;

    fireEvent.click(seekSlider, { clientX: 200 });
    expect(seekSlider).toHaveAttribute('aria-valuenow', '7.5');
    expect(screen.getByText('۰۰:۰۷ / ۰۰:۱۵')).toBeInTheDocument();

    fireEvent.keyDown(seekSlider, { key: 'ArrowRight' });
    expect(seekSlider).toHaveAttribute('aria-valuenow', '8.5');
    expect(screen.getByText('۰۰:۰۸ / ۰۰:۱۵')).toBeInTheDocument();

    fireEvent.keyDown(seekSlider, { key: 'ArrowLeft' });
    expect(seekSlider).toHaveAttribute('aria-valuenow', '7.5');

    // Synthetic pointer event without clientX never corrupts slider to NaN
    fireEvent.pointerDown(seekSlider);
    expect(seekSlider).toHaveAttribute('aria-valuenow', '7.5');

    // Pointer drag scrubbing from 25% to 60% (using MouseEvent since jsdom omits window.PointerEvent)
    fireEvent(seekSlider, new MouseEvent('pointerdown', { bubbles: true, clientX: 150 }));
    expect(seekSlider).toHaveAttribute('aria-valuenow', '3.8');
    fireEvent(seekSlider, new MouseEvent('pointermove', { bubbles: true, clientX: 220 }));
    fireEvent(seekSlider, new MouseEvent('pointerup', { bubbles: true, clientX: 220 }));
    expect(seekSlider).toHaveAttribute('aria-valuenow', '9');
    expect(screen.getByText('۰۰:۰۹ / ۰۰:۱۵')).toBeInTheDocument();

    // Home / End keys & playing from end restarts cleanly from 0
    fireEvent.keyDown(seekSlider, { key: 'End' });
    expect(seekSlider).toHaveAttribute('aria-valuenow', '15');
    fireEvent.click(screen.getByRole('button', { name: 'پخش صدای موتور' }));
    expect(seekSlider).toHaveAttribute('aria-valuenow', '0');
    expect(screen.getByRole('button', { name: 'توقف صدای موتور' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'توقف صدای موتور' }));
    expect(screen.getByRole('button', { name: 'پخش صدای موتور' })).toBeInTheDocument();

    fireEvent.keyDown(seekSlider, { key: 'Home' });
    expect(seekSlider).toHaveAttribute('aria-valuenow', '0');
    fireEvent.click(screen.getByRole('button', { name: 'پخش صدای موتور' }));
    expect(screen.getByRole('button', { name: 'توقف صدای موتور' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'توقف صدای موتور' }));

    fireEvent.click(screen.getByRole('button', { name: 'پخش مجدد' }));
    expect(seekSlider).toHaveAttribute('aria-valuenow', '0');
    expect(screen.getByRole('button', { name: 'توقف صدای موتور' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'توقف صدای موتور' }));

    // Governmental checklist and missing parts estimator are visible
    expect(screen.getByText(/چک‌لیست اختصاصی مزایده دولتی/)).toBeInTheDocument();
    expect(screen.getByText('Odometer')).toBeInTheDocument();
    expect(screen.getByText(/۱۱۸٬۴۰۰ کیلومتر/)).toBeInTheDocument();
    expect(screen.getByText(/لاستیک زاپاس و جک صندوق/)).toBeInTheDocument();
  });

  it('skips PaymentGatewayModal when logged-out user signs into a phone that already unlocked the vehicle or pack', async () => {
    render(<App />);

    // 1. User A (09121112233) unlocks the governmental auction PACK
    const buyPackButtons = screen.getAllByRole('button', { name: /خرید پکیج مزایده/ });
    fireEvent.click(buyPackButtons[0]);
    const dialog = screen.getByRole('dialog', { name: /تایید خرید پکیج مزایده/ });
    fireEvent.click(within(dialog).getByRole('checkbox'));
    fireEvent.click(within(dialog).getByRole('button', { name: /ورود به درگاه پرداخت پکیج/ }));

    await quickLogin('09121112233', '1234');
    expect(screen.getByText(/شبیه‌ساز درگاه پرداخت امن/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /پرداخت موفق/ }));
    expect(await screen.findByText(/پکیج باز شده/)).toBeInTheDocument();

    // 2. User A logs out via ProfileView
    fireEvent.click(screen.getAllByRole('button', { name: /حساب من/ })[0]);
    fireEvent.click(screen.getByRole('button', { name: /خروج/ }));
    expect(screen.getByText(/ورود سریع با شماره موبایل/)).toBeInTheDocument();

    // 3. Return to HomeView, open a DIFFERENT car in the same governmental pack (وانت آریسان ۲)
    fireEvent.click(screen.getByRole('button', { name: /ویترین مزایده‌ها/ }));
    fireEvent.click(screen.getByRole('heading', { name: /وانت آریسان ۲ دوگانه‌سوز XU7P/ }));

    // Locked while logged out
    expect(screen.getByText(/حالت پیش‌نمایش عمومی \(قفل\)/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: /پرداخت .* و باز کردن گزارش/ }));

    // Log back into 09121112233 -> MUST skip PaymentGatewayModal and unlock immediately!
    await quickLogin('09121112233', '1234');
    expect(screen.queryByText(/شبیه‌ساز درگاه پرداخت امن/)).not.toBeInTheDocument();
    expect(screen.getByText(/گالری استاندارد با واترمارک پویا و ضدکپی/)).toBeInTheDocument();
    expect(screen.getByText(/نیازی به پرداخت مجدد نیست/)).toBeInTheDocument();
  });

  it('unlocks Winning Bids Archive (VIP) and shows no-permission engine badge on insurance car', async () => {
    render(<App />);

    // Open Winning Bids Archive
    fireEvent.click(screen.getByRole('button', { name: /بانک قیمت‌ها \(VIP\)/ }));
    expect(screen.getByText(/بانک اطلاعات «قیمت‌های برنده شده قبلی»/)).toBeInTheDocument();
    expect(screen.getByText('VIP Archive')).toBeInTheDocument();
    expect(screen.getAllByText(/ویژه VIP/).length).toBeGreaterThan(0);

    // Purchase VIP
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: /فعال‌سازی اشتراک VIP/ }));
    await quickLogin('09123456789', '1234');
    fireEvent.click(screen.getByRole('button', { name: /پرداخت موفق/ }));

    expect(await screen.findByText(/اشتراک ماهانه VIP فعال شد/)).toBeInTheDocument();
    expect(screen.queryByText(/دسترسی کامل این بخش ویژه مشترکین VIP است/)).not.toBeInTheDocument();

    // Visit insurance vehicle (دنا پلاس) -> already unlocked by VIP + shows no_permission badge & insurance checklist
    fireEvent.click(screen.getByRole('button', { name: /ویترین مزایده‌ها/ }));
    fireEvent.click(screen.getByRole('heading', { name: /دنا پلاس توربو اتوماتیک آپشنال/ }));
    expect(screen.getByText('عدم مجوز استارت در پارکینگ')).toBeInTheDocument();
    expect(screen.getByText('Chassis & Pillars')).toBeInTheDocument();
    expect(screen.getByText('SRS Airbag')).toBeInTheDocument();
    expect(screen.getByText('Engine & Gearbox')).toBeInTheDocument();
    expect(screen.getByText(/ایربگ‌ها باز شده‌اند/)).toBeInTheDocument();
    expect(screen.getByText(/قابل شماره‌گذاری/)).toBeInTheDocument();
  });

  it('submits Layer 4/5 service requests (Setad, custom video, tow truck) and converts vehicle to Resale Showcase', async () => {
    render(<App />);

    // Pre-login quickly via Header button
    fireEvent.click(screen.getByRole('button', { name: /ورود سریع/ }));
    await quickLogin('09125554433', '1234');

    // Open an impounded vehicle and unlock it via single purchase
    fireEvent.click(screen.getByRole('heading', { name: /سمند LX موتور ملی EF7/ }));
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: /پرداخت .* و باز کردن گزارش/ }));
    fireEvent.click(screen.getByRole('button', { name: /پرداخت موفق/ }));
    expect(await screen.findByText(/چک‌لیست اختصاصی مزایده توقیفی/)).toBeInTheDocument();
    expect(screen.getByText('Key & Immobilizer')).toBeInTheDocument();
    expect(screen.getByText('ECU')).toBeInTheDocument();
    expect(screen.getByText('Catalyst')).toBeInTheDocument();
    expect(screen.getByText(/سوییچ ندارد/)).toBeInTheDocument();

    // Book Setad brokerage
    fireEvent.click(screen.getByRole('button', { name: /کارگزاری سامانه ستاد ایران/ }));
    expect(screen.getByText(/کارمزد خدمات: ۱,۲۰۰,۰۰۰ تومان/)).toBeInTheDocument();
    fireEvent.change(screen.getByPlaceholderText(/نام و نام خانوادگی متقاضی/), {
      target: { value: 'علی کریمی' },
    });
    fireEvent.click(screen.getByRole('button', { name: /ثبت درخواست کارگزاری/ }));

    // Book custom video
    fireEvent.click(screen.getByRole('button', { name: /درخواست ویدئوی اختصاصی/ }));
    expect(screen.getByText(/تعرفه ثابت: ۶۵۰,۰۰۰ تومان/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /ثبت سفارش ویدئوی اختصاصی/ }));

    // Book tow truck release service
    fireEvent.click(screen.getByRole('button', { name: /رزرو فوری خودروبر/ }));

    // Check ProfileView shows all 3 submitted service requests
    fireEvent.click(screen.getAllByRole('button', { name: /حساب من/ })[0]);
    expect(screen.getByText(/سوابق درخواست‌های خدمات، ستاد و ویدئو \(۳\)/)).toBeInTheDocument();
    expect(screen.getByText(/کارگزاری سامانه ستاد ایران/)).toBeInTheDocument();
    expect(screen.getByText(/درخواست ویدئوی اختصاصی از قطعه/)).toBeInTheDocument();
    expect(screen.getByText(/رزرو خودروبر \/ جرثقیل کفی/)).toBeInTheDocument();

    // Go back to vehicle and convert it into Resale Showcase
    fireEvent.click(screen.getByRole('button', { name: /سمند LX موتور ملی EF7/ }));
    fireEvent.click(screen.getByRole('button', { name: /تبدیل به ویترین فروش فوری/ }));
    fireEvent.click(screen.getByRole('button', { name: /انتشار در ویترین فروش فوری/ }));

    // Now on ResaleShowcaseView -> verify converted listing + seller contact reveal
    expect(
      screen.getByRole('heading', { name: /ویترین فروش فوری برندگان مزایده/ })
    ).toBeInTheDocument();
    const contactBtns = screen.getAllByRole('button', { name: /تماس با فروشنده/ });
    const targetContactBtn = contactBtns[0];
    fireEvent.click(targetContactBtn);
    expect(within(targetContactBtn).getByText(/۰۹۱۲۵۵۵۴۴۳۳/)).toBeInTheDocument();

    // Create a brand new resale listing via Resale modal
    fireEvent.click(screen.getByRole('button', { name: /ثبت آگهی فروش فوری برنده/ }));
    fireEvent.change(screen.getByPlaceholderText(/مدل خودرو/), {
      target: { value: 'کوییک R برنده مزایده' },
    });
    fireEvent.change(screen.getByPlaceholderText(/نام یا نام نمایشگاه فروشنده/), {
      target: { value: 'نمایشگاه تست' },
    });
    fireEvent.change(screen.getByPlaceholderText(/توضیحات وضعیت تحویل/), {
      target: { value: 'آماده تعویض پلاک' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^انتشار در ویترین فروش فوری$/ }));
    expect(screen.getByText(/کوییک R برنده مزایده/)).toBeInTheDocument();

    // Reset demo data from ProfileView
    fireEvent.click(screen.getAllByRole('button', { name: /حساب من/ })[0]);
    fireEvent.click(screen.getByRole('button', { name: /بازنشانی کامل داده‌ها و وضعیت تست/ }));
    expect(screen.getByText(/پکیج کامل مزایده‌ها/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /ورود سریع/ })).toBeInTheDocument();
  });

  it('allows publishing & deleting a vehicle in Admin Field Mode and adjusting Investor Simulator (including E)', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /پنل میدانی و مالی/ }));

    const modelInput = screen.getByPlaceholderText(/پژو ۲۰۷ دنده‌ای/);
    fireEvent.change(modelInput, { target: { value: 'تارا اتوماتیک V4 آزمایشی' } });
    fireEvent.click(screen.getByRole('button', { name: /ثبت و انتشار فوری خودرو در لیست اصلی/ }));

    expect(screen.getByText(/گزارش خودروی جدید با موفقیت در ویترین اصلی منتشر و ذخیره شد/)).toBeInTheDocument();
    expect(screen.getByText(/خودروهای موجود در سیستم \(۱۳\)/)).toBeInTheDocument();

    // Delete the newly published vehicle
    const deleteButtons = screen.getAllByRole('button', { name: 'حذف گزارش' });
    fireEvent.click(deleteButtons[0]);
    expect(screen.getByText(/خودروهای موجود در سیستم \(۱۲\)/)).toBeInTheDocument();

    // Switch to Investor Simulator and verify E slider + live Profit calculation
    fireEvent.click(screen.getByRole('button', { name: /شبیه‌ساز درآمدی سرمایه‌گذار/ }));
    expect(screen.getByText(/شبیه‌ساز درآمدی و مالی سرمایه‌گذار/)).toBeInTheDocument();
    expect(screen.getByText(/هزینه مستندسازی هر خودرو \(E\)/)).toBeInTheDocument();

    // Change C slider -> "اعمال روی قیمت‌گذاری زنده ویترین" button appears and works
    const sliders = screen.getAllByRole('slider');
    fireEvent.change(sliders[0], { target: { value: '2000000' } });
    fireEvent.click(screen.getByRole('button', { name: /اعمال روی قیمت‌گذاری زنده ویترین/ }));
    expect(screen.getByText(/فعال در ویترین فعلی/)).toBeInTheDocument();

    // Simulate loss scenario in InvestorSimulator and verify RTL negative formatting
    fireEvent.change(sliders[0], { target: { value: '800000' } }); // C = 800k => P1 = 200k
    fireEvent.change(sliders[1], { target: { value: '50' } }); // M = 50
    fireEvent.change(sliders[2], { target: { value: '1' } }); // K = 1 => reportsRev = 10M
    fireEvent.change(sliders[3], { target: { value: '0' } }); // S = 0 => vipRev = 0
    fireEvent.change(sliders[4], { target: { value: '600000' } }); // E = 600k => E_total = 30M
    fireEvent.change(sliders[5], { target: { value: '0' } }); // R_extra = 0 => Profit = -20M

    expect(
      screen.getByText(
        (_, el) => el?.tagName === 'DIV' && el.textContent?.trim() === '\u200e−۲۰ میلیون تومان'
      )
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        (_, el) =>
          el?.tagName === 'DIV' && el.textContent?.trim() === 'دقیق: \u200e−۲۰٬۰۰۰٬۰۰۰ تومان'
      )
    ).toBeInTheDocument();
    expect(screen.getByText(/\u200e−۲۰۰٪/)).toBeInTheDocument();
  });

  it('supports browser/mobile Back navigation (popstate) from open modals and VehicleDetailView', () => {
    render(<App />);

    // 1. Open Pack Modal on HomeView, simulate Back (popstate) -> closes only modal, stays on HomeView
    const buyPackButtons = screen.getAllByRole('button', { name: /خرید پکیج مزایده/ });
    fireEvent.click(buyPackButtons[0]);
    expect(screen.getByRole('dialog', { name: /تایید خرید پکیج مزایده/ })).toBeInTheDocument();

    fireEvent(window, new PopStateEvent('popstate', { state: { tab: 'home', vehicleId: null, modalOpen: false, appManaged: true } }));
    expect(screen.queryByRole('dialog', { name: /تایید خرید پکیج مزایده/ })).not.toBeInTheDocument();
    expect(screen.getByText(/پکیج کامل مزایده‌ها/)).toBeInTheDocument();

    // 2. Open VehicleDetailView -> open AuthModal -> Back closes AuthModal while keeping VehicleDetailView
    fireEvent.click(screen.getByRole('heading', { name: /پژو پارس LX موتور TU5/ }));
    expect(screen.getByRole('button', { name: /بازگشت به لیست مزایده‌ها/ })).toBeInTheDocument();
    expect(window.location.hash).toBe('#vehicle=veh-pars-tu5');

    fireEvent.click(screen.getByRole('button', { name: /ورود سریع/ }));
    expect(screen.getByRole('dialog', { name: /ورود سریع با شماره موبایل/ })).toBeInTheDocument();

    fireEvent(
      window,
      new PopStateEvent('popstate', {
        state: { tab: 'home', vehicleId: 'veh-pars-tu5', modalOpen: false, appManaged: true },
      })
    );
    expect(screen.queryByRole('dialog', { name: /ورود سریع با شماره موبایل/ })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /بازگشت به لیست مزایده‌ها/ })).toBeInTheDocument();

    // 3. Another Back (popstate) returns from VehicleDetailView to HomeView
    fireEvent(
      window,
      new PopStateEvent('popstate', {
        state: { tab: 'home', vehicleId: null, modalOpen: false, appManaged: true },
      })
    );
    expect(screen.queryByRole('button', { name: /بازگشت به لیست مزایده‌ها/ })).not.toBeInTheDocument();
    expect(screen.getByText(/پکیج کامل مزایده‌ها/)).toBeInTheDocument();
  });
});
