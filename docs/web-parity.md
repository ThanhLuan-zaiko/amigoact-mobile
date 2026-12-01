# Đối chiếu với web

Web (`../amigoact-fe`) là nguồn của sự thật. Bảng này liệt kê từng màn hình của web và màn hình tương ứng bên di động. Cập nhật bảng khi web thêm hoặc đổi màn hình, và chuyển thay đổi đó sang app trong cùng đợt.

Trạng thái: `xong` là đã chuyển đủ luồng, trường, kiểm tra, trạng thái rỗng và chữ hiển thị; `chưa` là chưa làm. Hiện **cả 50 màn hình của web đều đã có bản di động**. "Đã chạy" nghĩa là đã qua typecheck, lint, test và build bundle (`expo export`); chưa thử từng màn hình trên máy thật với backend thật.

## Cách chuyển

- Logic thuần trong `../amigoact-fe/src/lib/` được chép nguyên (cùng tên, cùng test) sang `src/lib/`: kiểm tra dữ liệu, định dạng, quyền, realtime, chat, giờ, chứng nhận, bài viết, phân trang.
- Mỗi Server Action của web có hàm cùng tên trong `src/lib/*Api.ts` hoặc `src/lib/*Actions.ts`, trả về cùng dạng `FormState`. Chỗ web gọi `redirect()` thì hàm trả `next`, màn hình mở địa chỉ đó (`follow`). Chỗ web gọi `revalidatePath` thì hàm gọi `invalidate()` (`src/lib/refreshBus.ts`), mọi màn hình đang mở tải lại dữ liệu.
- Bộ lọc, trang, thẻ và phòng chat nằm trong tham số địa chỉ (`router.setParams`), giống web giữ chúng trong URL, nên liên kết sâu mở đúng trạng thái.
- Lớp Tailwind trong `src/components/ui.ts` lấy từ `ui.ts` của web, chỉ thêm lớp chữ riêng vì React Native không kế thừa kiểu chữ.

## Khác biệt bắt buộc do nền tảng

| Chủ đề | Web | Di động |
| ---- | ---- | ---- |
| Lưu phiên | cookie httpOnly | `expo-secure-store` |
| Gọi backend | Server Action trên máy chủ Next.js | qua cổng chuyển tiếp mỏng (`gateway/`), xem `docs/architecture.md` |
| Địa chỉ tổ chức | chủ sở hữu xem `/organizations/<slug>`, người khác `/org/<slug>` | một địa chỉ `/org/<slug>` cho mọi người; liên kết `/organizations/<slug>/...` được chuyển hướng. Điện thoại không có thanh địa chỉ nên không cần hai dạng |
| Thanh bên (SideNav) | cột trái từ `md` | trên điện thoại web cũng ẩn cột này. App đưa nội dung của nó vào menu tài khoản (nút hình người trên header) để vẫn tới được Giờ, Chứng nhận, Tổ chức của tôi. Danh sách tổ chức đã tham gia không nằm trong thanh bên/menu nữa mà có trang riêng `/organizations/joined` trên cả hai nền tảng |
| Điều hướng quản trị nền tảng | rail riêng trong cột trái từ `md`; thanh phân đoạn dưới tiêu đề ở chiều rộng điện thoại | `PlatformTabs` ở đầu mỗi màn hình `/platform`, vì app không có cột trái; các mục lọc theo quyền từ `/platform/access` như web |
| Màu theo miền chức năng | teal cho trang chủ/hoạt động, indigo cho tổ chức, green cho giờ, amber cho chứng nhận, sky cho tin nhắn, violet cho quản trị, rose cho tương tác ấm; avatar chữ cái màu pastel theo tên (`avatarToneFor`); nền trang slate-50, thẻ trắng | cùng một hệ màu (`src/lib/domainPalette.ts` giống web), màu icon đọc từ `src/lib/theme.ts` vì React Native không dùng class cho thuộc tính màu của icon |
| Cột phải trang chủ (RightRail) | hiện từ `lg` | hiện khi màn hình rộng từ 1024 điểm (máy tính bảng ngang), giống web; điện thoại không hiện |
| Bố cục nhiều cột từ `xl` | hai, ba cột | một cột theo thứ tự của web trên điện thoại; `md:` chỉ căn giữa nội dung |
| Menu thả xuống, hộp thoại | `details`, `dialog` | `Sheet` trượt từ dưới lên và `Modal`, phân tách bằng viền, không bóng |
| Ô chọn ngày giờ | `input type="date"` / `datetime-local` | bộ chọn ngày giờ gốc của hệ điều hành; giá trị vẫn là chuỗi giờ trên đồng hồ như web (`toLocalInput`, `fromLocalInput`), đọc theo múi giờ của máy. `ZoneNote` ghi múi giờ đó như web, nhưng không cần ô ẩn `time_zone` vì app tự gửi |
| Múi giờ người xem | cookie `tz` do trình duyệt ghi, máy chủ đọc bằng `viewerTimeZone()` (mặc định `Asia/Ho_Chi_Minh`) | múi giờ của máy qua `Intl`; gọi các hàm định dạng không truyền `timeZone`. Không có máy chủ vẽ trang nên không cần cookie |
| Chọn tệp | `input type="file"`, kéo thả, dán ảnh | thư viện ảnh (`expo-image-picker`); không có kéo thả hay dán |
| Tiến độ tải lên trong chat | phần trăm qua XHR | vòng xoay, vì `fetch` của React Native không báo tiến độ |
| Video | hls.js hoặc HLS của trình duyệt, MP4 dự phòng | `expo-video` phát HLS và MP4 trực tiếp |
| Biểu đồ giờ | canvas | `react-native-svg`, cùng hình học `chartGeometry.ts`; chạm vào cột để xem số |
| Mã QR điểm danh | máy chủ vẽ SVG | app vẽ bằng `qrcode` và `react-native-svg`, cùng địa chỉ `/checkin?token=` (`EXPO_PUBLIC_APP_URL`). Màn trình chiếu mã (chạm vào mã trên thẻ phiên, như web) thêm hai việc chỉ điện thoại làm được: giữ màn hình không khóa (`expo-keep-awake`) và tăng độ sáng tối đa rồi trả lại như cũ khi đóng (`expo-brightness`) |
| Điểm danh | camera điện thoại mở trang web | thêm máy quét QR trong app (`expo-camera`), vẫn cần một lần bấm "Điểm danh" như web; nhập mã tay giữ nguyên. Cả hai đều có nút mã QR nổi ở chính giữa thanh điều hướng dưới: web dẫn tới trang `/checkin` nhập mã, app mở màn `/checkin` có sẵn máy quét |
| In chứng nhận | `window.print()` và tải PDF | mở PDF trong trình xem của máy (in, chia sẻ từ đó); không có nút In riêng |
| Tải tệp chat | thẻ `a download` | mở tệp trong trình duyệt của máy |
| Phân trang bài viết (con trỏ) ở trang chủ | cuộn gần cuối tự nối bài cũ (`InfiniteFeed`); khi tắt JavaScript, "Xem bài cũ hơn" vẫn mở trang mới bằng địa chỉ `?before=` | cuộn gần cuối tự nối bài cũ (`Page` `onNearBottom`); nút "Xem bài cũ hơn" vẫn hiện để bấm tay |
| Ẩn/hiện khung tạo bài và tab trang chủ | trượt bằng sticky và transform của trình duyệt (`FeedScrollReveal`) | dùng cơ chế native `stickyHeaderHiddenOnScroll` qua `Page`, vì React Native không có `position: sticky` và transition của trình duyệt |
| Kéo để làm mới | tải lại trang | kéo xuống ở mỗi màn hình |
| Giao diện sáng/tối | nút trên header, lưu `localStorage` | nút trên header, lưu trong `expo-secure-store`; chưa chọn thì theo hệ thống |
| Thông báo đẩy | không có | chưa có (Expo Notifications khi cần) |
| Toast thông báo mới | không có (web đã có rung chuông và badge trên tab trình duyệt) | có: `NotificationToast` nghe topic `ME` như chuông, hiện thẻ nổi giữa đáy màn hình 4,5 giây khi có thông báo mới đến lúc đang dùng app, chạm vào mở đích của thông báo. App không có badge tab trình duyệt nên cần tín hiệu riêng. Không hiệu ứng mờ dần vì CI cấm `style=` prop |
| Icon | `react-icons` (`fi`, cộng `BsQrCode`, `TbPin`, `TbPinnedOff`) | `Feather` của `@expo/vector-icons`; riêng QR và ghim dùng `MaterialCommunityIcons` (`qrcode`, `pin`, `pin-off`) |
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
| `/messages` | `src/app/messages.tsx` | xong: phòng chung, kênh, nhắn riêng, trả lời, cảm xúc, sửa, xóa, ghim, ảnh và video, đang nhập, realtime và hỏi lại mỗi 10 giây khi mất kết nối, nhãn "Tin nhắn chưa đọc" và nút cuộn tới nó và đánh dấu đã đọc theo khung nhìn (`useUnreadDivider`, `useReadMarking`); trên di động nút cuộn đặt nhãn giữa màn hình (`scrollToIndex` của FlatList) thay vì sát đỉnh như web, và việc xem tin theo dõi qua `onViewableItemsChanged` thay vì IntersectionObserver vì danh sách ngược |

### Hoạt động và điểm danh

| Web | Di động | Trạng thái |
| ---- | ---- | ---- |
| `/activities` | `src/app/activities/index.tsx` | xong |
| `/activities/[id]` | `src/app/activities/[id]/index.tsx` | xong |
| `/activities/[id]/edit` | `src/app/activities/[id]/edit.tsx` | xong, gồm ca |
| `/activities/[id]/registrations` | `src/app/activities/[id]/registrations.tsx` | xong |
| `/activities/[id]/attendance` | `src/app/activities/[id]/attendance/index.tsx` | xong, chạm vào mã QR để trình chiếu toàn màn hình như web |
| `/activities/[id]/attendance/[sessionId]` | `src/app/activities/[id]/attendance/[sessionId].tsx` | xong |
| `/activities/[id]/hours` | `src/app/activities/[id]/hours.tsx` | xong |
| `/activities/[id]/appeals` | `src/app/activities/[id]/appeals.tsx` | xong |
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
| `/org/[slug]/members` | `src/app/org/[slug]/members.tsx` | xong |
| `/org/[slug]/roles` | `src/app/org/[slug]/roles.tsx` | xong |
| `/org/[slug]/settings` | `src/app/org/[slug]/settings.tsx` | xong, gồm bộ sưu tập, quy tắc giờ, thùng rác |
| `/org/[slug]/hours` | `src/app/org/[slug]/hours.tsx` | xong |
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
| `/platform` | `src/app/platform/index.tsx` | xong |
| `/platform/organizations` | `src/app/platform/organizations/index.tsx` | xong |
| `/platform/organizations/[id]` | `src/app/platform/organizations/[id]/index.tsx` | xong: lý do/ghi chú nhập trong một ô dùng chung thay vì hộp thoại riêng từng hành động |
| `/platform/admins` | `src/app/platform/admins/index.tsx` | xong: di động cấp vai trò kiểm duyệt viên; cấp quản trị viên đầy đủ thực hiện trên web |
| `/platform/audit-logs` | `src/app/platform/audit-logs/index.tsx` | xong |

Trang lỗi của web (`not-found.tsx`) có bản `src/app/+not-found.tsx`; trang không tìm thấy tổ chức và hoạt động nằm trong `OrgScreen` và `ActivityScreen`.
