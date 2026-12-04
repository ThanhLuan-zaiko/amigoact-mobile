# Đối chiếu với web

Web (`../amigoact-fe`) là nguồn của sự thật. Bảng này liệt kê từng màn hình của web và màn hình tương ứng bên di động. Cập nhật bảng khi web thêm hoặc đổi màn hình, và chuyển thay đổi đó sang app trong cùng đợt.

Trạng thái: `xong` là đã chuyển đủ luồng, trường, kiểm tra, trạng thái rỗng và chữ hiển thị; `chưa` là chưa làm. Hiện **cả 50 màn hình của web đều đã có bản di động**. "Đã chạy" nghĩa là đã qua typecheck, lint, test và build bundle (`expo export`); chưa thử từng màn hình trên máy thật với backend thật.

## Cách chuyển

- Logic thuần trong `../amigoact-fe/src/lib/` được chép nguyên (cùng tên, cùng test) sang `src/lib/`: kiểm tra dữ liệu, định dạng, quyền, realtime, chat, giờ, chứng nhận, bài viết, phân trang.
- Mỗi Server Action của web có hàm cùng tên trong `src/lib/*Api.ts` hoặc `src/lib/*Actions.ts`, trả về cùng dạng `FormState`. Chỗ web gọi `redirect()` thì hàm trả `next`, màn hình mở địa chỉ đó (`follow`). Chỗ web gọi `revalidatePath` thì hàm gọi `invalidate()` (`src/lib/refreshBus.ts`): bộ nhớ đệm bị đánh dấu cũ, màn hình đang hiển thị tải lại dữ liệu, các màn hình khác tải lại khi hiện lại.
- Bộ lọc, trang, thẻ và phòng chat nằm trong tham số địa chỉ (`router.setParams`), giống web giữ chúng trong URL, nên liên kết sâu mở đúng trạng thái.
- Lớp Tailwind trong `src/components/ui.ts` lấy từ `ui.ts` của web, chỉ thêm lớp chữ riêng vì React Native không kế thừa kiểu chữ.

## Khác biệt bắt buộc do nền tảng

| Chủ đề | Web | Di động |
| ---- | ---- | ---- |
| Lưu phiên | cookie httpOnly | `expo-secure-store` |
| Gọi backend | Server Action trên máy chủ Next.js | qua cổng chuyển tiếp mỏng (`gateway/`), xem `docs/architecture.md` |
| Địa chỉ tổ chức | chủ sở hữu xem `/organizations/<slug>`, người khác `/org/<slug>` | một địa chỉ `/org/<slug>` cho mọi người; liên kết `/organizations/<slug>/...` được chuyển hướng. Điện thoại không có thanh địa chỉ nên không cần hai dạng |
| Thanh bên (SideNav) | cột trái từ `md`; dưới `md` thanh dưới chỉ có 4 tab + nút QR nên ba mục còn lại (Giờ, Chứng nhận, Tổ chức của tôi) nằm trong menu avatar trên header | app đưa toàn bộ SideNav vào menu tài khoản (nút hình người trên header), kể cả các mục đã có ở thanh dưới. Danh sách tổ chức đã tham gia không nằm trong thanh bên/menu nữa mà có trang riêng `/organizations/joined` trên cả hai nền tảng |
| Điều hướng quản trị nền tảng | rail riêng trong cột trái từ `md` (vai trò của người xem, số việc chờ cạnh "Tổ chức" và "Báo cáo vi phạm"); thanh phân đoạn dưới tiêu đề ở chiều rộng điện thoại | `PlatformTabs` ở đầu mỗi màn hình `/platform`, vì app không có cột trái; các mục lọc theo quyền từ `/platform/access` như web, số việc chờ nằm trong ngoặc sau tên mục. `PlatformTabs` cũng nghe topic `platform:` và gọi `invalidate()`, thay cho `LiveRefresh` trong layout web |
| Tự tải lại trang tổ chức, hoạt động, bài viết | `LiveRefresh` trong layout `org/[slug]`, `activities/[id]` và `posts/[postId]` (sự kiện trong `src/lib/liveEvents.ts`) | `OrgLive` trong `OrgScreen` nghe cùng topic và cùng sự kiện, lấy id hoạt động hoặc bài từ tham số đường dẫn, rồi gọi `invalidate()`, vì Expo Router ở đây không có layout lồng cho từng tổ chức. Các màn hình cá nhân (`/activities`, `/hours`, `/certificates`, `/organizations`, `/trash`) gọi `useLiveRefresh(ME, ...)` như web |
| Bộ nhớ đệm dữ liệu | trang render trên máy chủ cạnh backend, cache của Next.js | `src/lib/reads.ts` giữ câu trả lời GET trong bộ nhớ: màn hình mở lại hiện ngay dữ liệu lần trước rồi tải lại ngầm, sau `invalidate()` chỉ màn hình đang hiển thị tải lại ngay. Vì mỗi lần đọc trên điện thoại đi qua mạng hai chặng (app tới gateway, gateway tới backend), không có bộ nhớ đệm thì mỗi lần chuyển màn hình đều phải chờ |
| Tìm nhanh quản trị | nút "Tìm nhanh" ở đầu trang và phím Ctrl K mở hộp thoại | ô `QuickSearch` trên màn hình tổng quan, vì điện thoại không có phím tắt; cùng API `/platform/search`, kết quả hiện từ ký tự đầu tiên |
| Xuất CSV | Route Handler trả file tải về | `exportCsv` (nền tảng) và `exportRegistrationsCsv`, `exportOrgHoursCsv` (`src/lib/orgExportApi.ts`, tổ chức) lấy CSV qua gateway, đổi tiêu đề cột bằng `translateCsvHeader` rồi mở share sheet của hệ điều hành (`Share.share`, nút `CsvShareButton`), vì app không có thư mục tải về như trình duyệt |
| Sắp xếp danh sách quản trị | bấm tiêu đề cột của bảng | menu "Sắp xếp" với các lựa chọn cột và chiều, vì điện thoại hiện danh sách dạng thẻ chứ không phải bảng; số dòng mỗi trang (20/50/100) chọn trong "Bộ lọc chi tiết" như web |
| Thao tác hàng loạt trên tổ chức | ô chọn ở mỗi dòng của bảng, thanh thao tác phía trên | nút "Chọn nhiều tổ chức" bật chế độ chọn: chạm một thẻ để chọn thay vì mở nó, `BulkPanel` có cùng thao tác, lý do mẫu và bước gõ lại số tổ chức khi đình chỉ như web, vì thẻ trên điện thoại không có chỗ cho ô chọn riêng |
| Màu theo miền chức năng | teal cho trang chủ/hoạt động, indigo cho tổ chức, green cho giờ, amber cho chứng nhận, sky cho tin nhắn, violet cho quản trị, rose cho tương tác ấm; avatar chữ cái màu pastel theo tên (`avatarToneFor`); nền trang slate-50, thẻ trắng | cùng một hệ màu (`src/lib/domainPalette.ts` giống web), màu icon đọc từ `src/lib/theme.ts` vì React Native không dùng class cho thuộc tính màu của icon |
| Cột phải trang chủ (RightRail) | hiện từ `lg` | hiện khi màn hình rộng từ 1024 điểm (máy tính bảng ngang), giống web; điện thoại không hiện |
| Bố cục nhiều cột từ `xl` | hai, ba cột | một cột theo thứ tự của web trên điện thoại; `md:` chỉ căn giữa nội dung |
| Menu thả xuống, hộp thoại | `details`, `dialog` | `Sheet` trượt từ dưới lên và `Modal`, phân tách bằng viền, không bóng |
| Ô chọn ngày giờ | `input type="date"` / `datetime-local` | bộ chọn ngày giờ gốc của hệ điều hành; giá trị vẫn là chuỗi giờ trên đồng hồ như web (`toLocalInput`, `fromLocalInput`), đọc theo múi giờ của máy. `ZoneNote` ghi múi giờ đó như web, nhưng không cần ô ẩn `time_zone` vì app tự gửi |
| Múi giờ người xem | cookie `tz` do trình duyệt ghi, máy chủ đọc bằng `viewerTimeZone()` (mặc định `Asia/Ho_Chi_Minh`) | múi giờ của máy qua `Intl`; gọi các hàm định dạng không truyền `timeZone`. Không có máy chủ vẽ trang nên không cần cookie |
| Chọn tệp | `input type="file"`, kéo thả, dán ảnh | thư viện ảnh (`expo-image-picker`); không có kéo thả hay dán |
| Tiến độ tải lên trong chat | phần trăm qua XHR | vòng xoay, vì `fetch` của React Native không báo tiến độ |
| Video | hls.js hoặc HLS của trình duyệt, MP4 dự phòng | `expo-video` phát HLS và MP4 trực tiếp |
| Biểu đồ giờ | canvas, nhãn trục đo chính xác bằng `measureText` (`fitText`) | `react-native-svg`, cùng hình học `chartGeometry.ts`; chạm vào cột để xem số. Native không đo được chữ nên nhãn trục cắt bằng ước lượng `fitLabel` (~0,6em mỗi ký tự, hơi rộng để nhãn không bao giờ chồng nhau) |
| Mã QR điểm danh | máy chủ vẽ SVG | app vẽ bằng `qrcode` và `react-native-svg`, cùng địa chỉ `/checkin?token=` (`EXPO_PUBLIC_APP_URL`). Màn trình chiếu mã (chạm vào mã trên thẻ phiên, như web) thêm hai việc chỉ điện thoại làm được: giữ màn hình không khóa (`expo-keep-awake`) và tăng độ sáng tối đa rồi trả lại như cũ khi đóng (`expo-brightness`) |
| Điểm danh | camera điện thoại mở trang web | thêm máy quét QR trong app (`expo-camera`), vẫn cần một lần bấm "Điểm danh" như web; nhập mã tay giữ nguyên. Cả hai đều có nút mã QR nổi ở chính giữa thanh điều hướng dưới: web dẫn tới trang `/checkin` nhập mã, app mở màn `/checkin` có sẵn máy quét |
| Khung chứng nhận | `CertificateFrame` vẽ khung có sẵn khi mẫu không có ảnh nền, mã QR theo `APP_URL` | cùng khung từ `src/lib/certificateFrame.ts` (chép nguyên), vẽ bằng `react-native-svg`; mã QR theo `EXPO_PUBLIC_APP_URL`, không có thì dùng `amigoact://certificates/verify/<serial>` (`certificateLink.ts`); tiêu đề dùng Be Vietnam Pro SemiBold vì app chỉ nạp tới 600 |
| In chứng nhận | `window.print()` và tải PDF | mở PDF trong trình xem của máy (in, chia sẻ từ đó); không có nút In riêng |
| Tải tệp chat | thẻ `a download` | mở tệp trong trình duyệt của máy |
| Bộ chọn tổ chức và hộp thoại chat (tạo kênh, cài đặt kênh) | `<select>` và `<dialog>` | `SelectMenu` và `Sheet` trượt từ đáy màn hình |
| Phân trang bài viết (con trỏ) ở trang chủ | cuộn gần cuối tự nối bài cũ (`InfiniteFeed`); khi tắt JavaScript, "Xem bài cũ hơn" vẫn mở trang mới bằng địa chỉ `?before=` | cuộn gần cuối tự nối bài cũ (`Page` `onNearBottom`); nút "Xem bài cũ hơn" vẫn hiện để bấm tay |
| Thanh thao tác hàng loạt của danh sách tổ chức quản trị | dính dưới header khi cuộn (`sticky top-16`) | nằm trên vùng cuộn qua `Page` `top` khi đang ở chế độ "Chọn nhiều tổ chức", gọn hai hàng, có nút X "Thôi chọn nhiều" để thoát chế độ mà không phải cuộn lên đầu danh sách (web không có chế độ chọn riêng, ô chọn luôn hiện); nút "Chọn cả trang" đổi thành "Bỏ chọn trang này" khi đã chọn hết, như web; React Native không có `position: sticky`, và thanh không đứng ở chỗ cũ trong danh sách trước khi cuộn |
| Ẩn/hiện khung tạo bài và tab trang chủ | trượt bằng sticky và transform của trình duyệt (`FeedScrollReveal`) | dùng cơ chế native `stickyHeaderHiddenOnScroll` qua `Page`, vì React Native không có `position: sticky` và transition của trình duyệt |
| Kéo để làm mới | tải lại trang | kéo xuống ở mỗi màn hình |
| Giao diện sáng/tối | nút trên header, lưu `localStorage` | nút trên header, lưu trong `expo-secure-store`; chưa chọn thì theo hệ thống |
| Hộp thoại tài khoản bị khóa | `AccountLockNotice` trong layout `(app)`: `<dialog>` với lý do và đếm ngược 5 giây; "Đóng" hoặc Esc đăng xuất ngay, rồi xóa cookie và tải lại hẳn `/login` | `AccountLockNotice` trong `_layout.tsx`: `Modal` với nút "Đóng"; nút quay lại của Android cũng đăng xuất ngay, cùng `src/lib/accountLock.ts`, rồi `signOut` và `router.replace("/login")`. App không tải lại trang được, nên socket đóng bằng `client.end()` và mở lại khi có người đăng nhập kế tiếp (`restart`) |
| Hộp thoại thay đổi về tổ chức | `OrgModerationNotice` cạnh `AccountLockNotice`, cùng `CountdownNotice`; đình chỉ, ẩn, bị xóa khỏi tổ chức, bị hạ quyền; chỉ hiện khi đang ở trang của đúng tổ chức đó (`src/lib/orgModeration.ts`) | `OrgModerationNotice` trong `_layout.tsx`, cùng lib và `CountdownNotice` native; màn hình tổ chức chỉ có địa chỉ `/org/<slug>` nên đình chỉ và bị xóa luôn về `/`. Nút quay lại của Android đóng ngay |
| Hộp thoại mất vai trò nền tảng | `PlatformRevokedNotice` ở layout `(app)`, chỉ trên `/platform` | `PlatformRevokedNotice` trong `_layout.tsx`, cùng `src/lib/platformRevoke.ts`; hết giờ về `/` và tải lại hồ sơ (`refreshUser`) thay cho `router.refresh` |
| Hộp thoại bài viết bị ẩn hoặc xóa | `PostGoneNotice` trên trang bài, nghe `post:<id>` | `PostGoneNotice` trên màn hình bài, cùng `src/lib/postModeration.ts` |
| Hộp thoại nhập lý do kiểm duyệt | `ReasonPicker`, `ReasonAction` (ẩn bài, xóa bài của người khác, xóa thành viên), ô lý do trong `MemberRolePicker` và hộp thu hồi quản trị; lý do mẫu ở `src/lib/moderationReasons.ts` | `ReasonPicker`, `ReasonAction` native trong `src/components/common/`, cùng lib; ô lý do nằm trong sheet "Gán vai trò" |
| Thông báo đẩy | không có | chưa có (Expo Notifications khi cần) |
| Toast thông báo mới | có: `NotificationToast` giữa đáy màn hình 5 giây, nằm trên thanh điều hướng điện thoại, bấm mở đích của thông báo, có nút X | có: cùng thẻ như web (nền thẻ, ô icon teal, chi tiết, nút X), 5 giây, chạm vào mở đích của thông báo. Khác web do nền tảng: thêm **âm báo mặc định của điện thoại** (`systemChime.ts`, qua `expo-notifications`: iOS chỉ trình bày âm thanh, Android phát `DEFAULT_NOTIFICATION_URI` mà không đẩy lên khay; nhiều thông báo dồn trong 2 giây chỉ kêu một lần, `src/lib/notificationSound.ts`). Chế độ im lặng và tập trung của máy quyết định có nghe hay không. iOS xin quyền thông báo một lần khi đã đăng nhập; Android không cần quyền. App không có badge tab trình duyệt nên cần tín hiệu riêng. Không hiệu ứng mờ dần vì CI cấm `style=` prop |
| Badge "Tin nhắn" | số chưa đọc trên mục SideNav và tab MobileNav, nuôi bởi `ChatBadgeSource` trong layout `(app)` | cùng kho `src/lib/chatBadge.ts` và `ChatBadgeSource` trong `_layout.tsx`; badge nằm trên tab "Tin nhắn" của thanh dưới và dòng "Tin nhắn" của menu tài khoản (điện thoại không có cột trái). Stack giữ màn `/messages` sống khi bị màn khác che: màn hình vẫn lái badge (socket và nhịp tải lại vẫn chạy) nhưng phòng "đang mở" không còn được coi là đang đọc, nên tin tới đó tính chưa đọc lại (`useFocusEffect` đặt `chatBadge.setAwake`) |
| Icon | `react-icons` (`fi`, cộng `BsQrCode`, `TbPin`, `TbPinnedOff`) | `Feather` của `@expo/vector-icons`; riêng QR và ghim dùng `MaterialCommunityIcons` (`qrcode`, `pin`, `pin-off`) |
| Chữ dưới icon | dưới `sm` (khổ điện thoại): nút icon có chữ ngắn dưới icon (`captionButton` + `Caption`), thanh phân đoạn thu gọn có chữ nhỏ dưới icon cho mọi mục, `MobileNav` có chữ dưới mỗi tab. Từ `sm` trở lên chữ ẩn, tên hiện khi rê chuột (`title`) | cùng quy tắc và cùng chữ (`caption` của `IconButton`, `ActionButton`, `ConfirmAction`, `ReasonAction`, `openCaption` của `InlineReasonForm`; `Segments` có `compact`; thanh dưới), nhưng hiện ở **mọi** chiều rộng vì app không có chuột cả trên máy tính bảng. `label` giữ tên đầy đủ cho trình đọc màn hình. Icon ai cũng hiểu (đóng, quay lại, tìm, trang trước/sau, gửi, sáng/tối, chuông) và nút trong thẻ bảng tin giữ nguyên chỉ icon trên cả hai nền tảng |
| Tìm kiếm trên header | ô trên header từ `md`, danh sách thả xuống; dưới `md` nút kính lúp mở màn hình tìm riêng (`docs/search.md` của web) | luôn là nút kính lúp mở `SearchScreen` (một `Modal` toàn màn hình), cùng logic `quickSearch.ts`/`pageSearch.ts` và cùng thứ tự nhóm; `quickSearch` trong `src/lib/searchApi.ts` thay Server Action. Phím tìm của bàn phím thay cho Enter; điện thoại không có phím mũi tên nên không có dòng được chọn. Trang chủ không còn ô tìm riêng như web |
| Hình dạng ảnh theo kích thước gốc | `width`/`height` của `img` | lớp `aspect-[...]` gần nhất trong `src/lib/aspectClasses.ts`, vì không được dùng `style` |

## Màn hình

### Tài khoản

| Web | Di động | Trạng thái |
| ---- | ---- | ---- |
| `/login` | `src/app/login.tsx` | xong, có `?next=` |
| `/register` | `src/app/register.tsx` | xong |
| `/forgot-password` | `src/app/forgot-password.tsx` | xong |
| `/reset-password` | `src/app/reset-password.tsx` | xong, `amigoact://reset-password?token=...` |
| `/verify-email` | `src/app/verify-email.tsx` | xong, `amigoact://verify-email?token=...` |
| `/account` | `src/app/account/index.tsx` | xong |
| `/account/security` | `src/app/account/security.tsx` | xong |
| `/account/notifications` | `src/app/account/notifications.tsx` | xong |

### Bảng tin, khám phá, thông báo, tin nhắn

| Web | Di động | Trạng thái |
| ---- | ---- | ---- |
| `/` (Tất cả chỉ có bài, hoạt động nằm trong bài; Tổ chức, thẻ, Tổ chức của tôi; `?tab=activities` là danh sách hoạt động) | `src/app/index.tsx`, `ActivityDirectory` | xong. Web chỉ có một ô tìm trên header ("Tìm hoạt động, thành phố"); ở độ rộng điện thoại web hiện ô đó trong danh sách hoạt động, nên app cũng hiện `SearchField` ở đó như tab "Tổ chức". Khung tạo bài và tab ẩn khi cuộn xuống, hiện lại khi cuộn lên như web; app đặt chúng làm đầu mục `autoHideTop` của `Page` và dùng cơ chế native `stickyHeaderHiddenOnScroll` vì React Native không có `position: sticky` của trình duyệt. |
| `/explore` (chuyển hướng sang `/?tab=activities`) | `src/app/explore.tsx` | xong, chuyển hướng như web, giữ `q`, `page` cho link `amigoact://explore` cũ; `city` đứng một mình được đọc như từ khóa tìm |
| `/compose` | `src/app/compose.tsx` | xong (chuyển hướng như web) |
| `/drafts` | `src/app/drafts.tsx` | xong |
| `/trash` | `src/app/trash.tsx` | xong |
| `/notifications` (và chuông trên header) | `src/app/notifications.tsx`, `NotificationBell` | xong, realtime; mở bảng tự đánh dấu tất cả đã đọc như web |
| `/messages` | `src/app/messages.tsx` | xong: phòng chung, kênh, nhắn riêng, trả lời, cảm xúc, sửa, xóa, ghim, ảnh và video, đang nhập, realtime và hỏi lại mỗi 10 giây khi mất kết nối, nhãn "Tin nhắn chưa đọc" và nút cuộn tới nó và đánh dấu đã đọc theo khung nhìn (`useUnreadDivider`, `useReadMarking`); tổng số chưa đọc trên tab "Tin nhắn" và dòng "Tin nhắn" của menu tài khoản như badge web (`chatBadge`, `ChatBadgeSource`, `ChatUnreadBadge`); trên di động nút cuộn đặt nhãn giữa màn hình (`scrollToIndex` của FlatList) thay vì sát đỉnh như web, và việc xem tin theo dõi qua `onViewableItemsChanged` thay vì IntersectionObserver vì danh sách ngược; tab "Của tôi", bộ chọn tổ chức, nút "Tạo kênh" (`CreateChannelSheet`) và "Cài đặt kênh" (`ChannelSettingsSheet`: thành viên kênh giới hạn, thêm/xóa thành viên, lưu trữ), badge chủ sở hữu và vai trò cạnh tên tác giả như web; tin không đọc được (`unreadable`, máy chủ thiếu khóa giải mã) hiện biểu tượng khóa và "Không đọc được tin nhắn này.", không có nút Trả lời và Sửa, như web (`quoteText`, `messageRights`); nút "Thành viên" trong đầu phòng chung và kênh mở `ChatMembersSheet` (tab "Kênh" quản lý thành viên kênh giới hạn, tab "Tổ chức" là danh sách thành viên tổ chức dùng chung `MemberRoles`/`MemberActions` và `memberActionRights` với màn `/org/[slug]/members`, nút "Nhắn riêng", "Tải thêm", liên kết mở trang Thành viên, đồng bộ qua topic `members.changed`/`roles.changed`) |

### Hoạt động và điểm danh

| Web | Di động | Trạng thái |
| ---- | ---- | ---- |
| `/activities` | `src/app/activities/index.tsx` | xong, tiêu đề "Hoạt động của tôi" như web; nút "Chứng nhận" và "Tải PDF" khi đã được cấp (PDF mở trong trình xem của máy) |
| `/org/[slug]/activities/[id]` | `src/app/org/[slug]/activities/[id]/index.tsx` | xong, nằm trong `OrgScreen`; hàng tổ chức gọn ở trên như web |
| `/org/[slug]/activities/[id]/edit` | `src/app/org/[slug]/activities/[id]/edit.tsx` | xong, gồm ca |
| `/org/[slug]/activities/[id]/registrations` | `src/app/org/[slug]/activities/[id]/registrations.tsx` | xong: kèm nút CSV (mọi đăng ký, điểm danh, giờ, chứng nhận) |
| `/org/[slug]/activities/[id]/attendance` | `src/app/org/[slug]/activities/[id]/attendance/index.tsx` | xong, chạm vào mã QR để trình chiếu toàn màn hình như web; tải lại phiên khi mã QR xoay vòng (`qrRefreshDelay`, như `QrRefresh` của web) |
| `/org/[slug]/activities/[id]/attendance/[sessionId]` | `src/app/org/[slug]/activities/[id]/attendance/[sessionId].tsx` | xong |
| `/org/[slug]/activities/[id]/hours` | `src/app/org/[slug]/activities/[id]/hours.tsx` | xong |
| `/org/[slug]/activities/[id]/appeals` | `src/app/org/[slug]/activities/[id]/appeals.tsx` | xong |
| `/activities/[id]` cũ | `src/app/activities/[id]/index.tsx`, `src/app/activities/[id]/[...rest].tsx` | xong: không phải màn thật; tải hoạt động rồi chuyển sang địa chỉ trong tổ chức, giữ phần đường dẫn còn lại |
| `/checkin` | `src/app/checkin.tsx` | xong, thêm máy quét QR |
| `/hours` | `src/app/hours.tsx` | xong |

### Chứng nhận

| Web | Di động | Trạng thái |
| ---- | ---- | ---- |
| `/certificates` | `src/app/certificates/index.tsx` | xong |
| `/certificates/verify` | `src/app/certificates/verify/index.tsx` | xong |
| `/certificates/verify/[serial]` | `src/app/certificates/verify/[serial].tsx` | xong |

### Tổ chức

| Web | Di động | Trạng thái |
| ---- | ---- | ---- |
| `/organizations` | `src/app/organizations/index.tsx` | xong |
| `/organizations/new` | `src/app/organizations/new.tsx` | xong |
| `/organizations/joined` | `src/app/organizations/joined.tsx` | xong, biểu đồ thành viên và loại hình như web |
| `/org/[slug]` | `src/app/org/[slug]/index.tsx` | xong |
| `/org/[slug]/activities` | `src/app/org/[slug]/activities/index.tsx` | xong |
| `/org/[slug]/activities/new` | `src/app/org/[slug]/activities/new.tsx` | xong |
| `/org/[slug]/activities/drafts` | `src/app/org/[slug]/activities/drafts.tsx` | xong |
| `/org/[slug]/activities/trash` | `src/app/org/[slug]/activities/trash.tsx` | xong |
| `/org/[slug]/applications` | `src/app/org/[slug]/applications.tsx` | xong |
| `/org/[slug]/members` | `src/app/org/[slug]/members/index.tsx` | xong; với người quản lý thành viên, tên mở hồ sơ (`PersonRow` `onOpen`) |
| `/org/[slug]/members/[userId]` | `src/app/org/[slug]/members/[userId].tsx` | xong: hồ sơ, liên hệ (email, điện thoại mở bằng `Linking`), số liệu, lịch sử tham gia; PDF chứng nhận mở trong trình xem của máy như trang xác minh |
| `/org/[slug]/roles` | `src/app/org/[slug]/roles.tsx` | xong |
| `/org/[slug]/settings` | `src/app/org/[slug]/settings.tsx` | xong, gồm bộ sưu tập, quy tắc giờ, thùng rác |
| `/org/[slug]/hours` | `src/app/org/[slug]/hours.tsx` | xong: kèm nút CSV giờ từng tình nguyện viên, cùng khoảng ngày với biểu đồ |
| `/org/[slug]/certificates` | `src/app/org/[slug]/certificates/index.tsx` | xong |
| `/org/[slug]/certificates/new` | `src/app/org/[slug]/certificates/new.tsx` | xong |
| `/org/[slug]/certificates/[templateId]` | `src/app/org/[slug]/certificates/[templateId].tsx` | xong |
| `/org/[slug]/posts` | `src/app/org/[slug]/posts/index.tsx` | xong |
| `/org/[slug]/posts/new` | `src/app/org/[slug]/posts/new.tsx` | xong |
| `/org/[slug]/posts/drafts` | `src/app/org/[slug]/posts/drafts.tsx` | xong |
| `/org/[slug]/posts/trash` | `src/app/org/[slug]/posts/trash.tsx` | xong |
| `/org/[slug]/posts/[postId]` | `src/app/org/[slug]/posts/[postId]/index.tsx`, `PostSidePanel` | xong: tab Hoạt động, Bình luận, Bài viết khác dưới bài (`?tab=`). Bình luận kiểu mạng xã hội như web (ảnh đại diện, tim, trả lời một cấp, thời gian tương đối theo múi giờ của máy); ô nhập nằm cuối danh sách thay vì dính đáy, vì màn hình là một ScrollView và bàn phím đẩy ô lên. Hàng ngắn của tổ chức nằm trên vùng cuộn (`Page` `top`), tương đương sticky trên web |
| `/org/[slug]/posts/[postId]/edit` | `src/app/org/[slug]/posts/[postId]/edit.tsx` | xong |
| `/users/[id]` | `src/app/users/[id].tsx` | xong: hồ sơ công khai theo `docs/profiles.md`; xem nhanh bằng `Modal` (không phải popup của trình duyệt) từ avatar/tên trong bình luận; mở cho cả khách như web, email chỉ thành viên đăng nhập mới thấy |


### Quản trị nền tảng

| Web | Di động | Trạng thái |
| ---- | ---- | ---- |
| `/platform` | `src/app/platform/index.tsx` | xong: tìm nhanh, ô "Cần xử lý" (kể cả báo cáo đang mở, tài khoản bị khóa) mở danh sách đã lọc qua route params, ô xu hướng 7/30/90 ngày, hai biểu đồ theo ngày, dải quy mô và hoạt động gần đây xếp dưới cùng vì điện thoại chỉ có một cột |
| `/platform/organizations` | `src/app/platform/organizations/index.tsx` | xong: bộ lọc nhanh có số đếm, tìm kiếm khi gõ (`useLiveQuery`, như `LiveSearchInput` của web), sắp xếp, bộ lọc chi tiết (trạng thái, pháp lý, hiển thị, loại, ngày tạo) giữ trong route params, xuất CSV; nút quay lại của hệ điều hành thay cho link "Danh sách tổ chức" giữ bộ lọc |
| `/platform/organizations/[id]` | `src/app/platform/organizations/[id]/index.tsx` | xong: mỗi hành động mở hộp thoại riêng với lý do hoặc ghi chú, nút hiện theo trạng thái và quyền (`moderationOptions`); panel kiểm duyệt đứng trên hồ sơ vì điện thoại chỉ có một cột. Lý do mẫu, đếm ký tự, nút đỏ cho đình chỉ và gỡ xác minh, đình chỉ phải gõ lại đường dẫn; thẻ kiểm tra pháp lý, cảnh báo báo cáo đang mở và lịch sử kiểm duyệt như web |
| `/platform/admins` | `src/app/platform/admins/index.tsx` | xong: cấp cả hai vai trò có chọn thời hạn, đổi vai trò và thu hồi có hộp thoại xác nhận như web; hiện lần đăng nhập cuối, ngày hết hạn (amber khi còn dưới 7 ngày) và bảng quyền theo vai trò |
| `/platform/audit-logs` | `src/app/platform/audit-logs/index.tsx` | xong: lọc theo loại, ngày (`DateField`), tổ chức và người thực hiện trong route params; chạm tên người thực hiện để lọc theo người đó; lọc theo kết quả (thành công, bị từ chối quyền) và xuất CSV |
| `/platform/reports` | `src/app/platform/reports/index.tsx` | xong: tab trạng thái, lọc theo loại (tổ chức, bài viết, bình luận, hồ sơ) và theo tổ chức qua route params, link tới đối tượng bằng `reportTargetHref` như web, chủ nội dung và số vi phạm đã xác nhận (`violationsText`), chip biện pháp đã dùng (`REPORT_ACTION_DONE`); `ReportDecisions` như web: biện pháp theo loại nội dung và quyền (`reportActionsFor`: ẩn hoặc đình chỉ tổ chức, ẩn bài, xóa bình luận, khóa tài khoản) bắt buộc lý do có lý do mẫu, "Đã xử lý" chỉ đóng báo cáo, "Bỏ qua"; mọi nút đóng mọi báo cáo cùng nội dung và người báo cáo nhận `report_handled` |
| `/platform/users` | `src/app/platform/users/index.tsx` | xong: tìm khi gõ, lọc trạng thái, menu sắp xếp thay cho tiêu đề cột của bảng web |
| `/platform/users/[id]` | `src/app/platform/users/[id]/index.tsx` | xong: hồ sơ, tổ chức tham gia, khóa (lý do mẫu, gõ lại email) và mở khóa như web |
| `/platform/system` | `src/app/platform/system/index.tsx` | xong: database, realtime, SMTP, ứng dụng, xếp một cột |
| Nút "Báo cáo vi phạm" (trang tổ chức, bài viết, bình luận, hồ sơ) | `src/components/ReportButton.tsx` | xong: cùng điều kiện hiện nút và cùng lý do với web; ở bình luận là chữ "Báo cáo" trong hàng nút; hộp thoại là `ConfirmDialog` màu chính |

`src/lib/platformView.ts` được port từ web cùng test; chỉ khác phần lớp màu chip, vì React Native tách khung (`CHIP_BOX`) và chữ (`CHIP_TEXT`). `src/lib/platformInsights.ts` (xu hướng, nhãn tài khoản và báo cáo, link đối tượng bị báo cáo, CSV, thời hạn quyền, sắp xếp, số dòng mỗi trang) và `src/lib/platformActions.ts` (thao tác hàng loạt và tóm tắt kết quả, lý do mẫu, bảng quyền theo vai trò) được chép nguyên từ web cùng test. `src/lib/orgExport.ts` (đường dẫn, khoảng ngày và nhãn cột của CSV tổ chức) cũng được chép nguyên từ web cùng test. `src/lib/nextPath.ts` (`safeNextPath`, chặn chuyển hướng ra trang khác sau đăng nhập) và `src/lib/attendance.ts` (kể cả `qrRefreshDelay` cho mã QR xoay vòng) cũng vậy.

Trang lỗi của web (`not-found.tsx`) có bản `src/app/+not-found.tsx`; trang không tìm thấy tổ chức và hoạt động nằm trong `OrgScreen` và `ActivityScreen`.
