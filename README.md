# Puppy ThinkLess · BBQ Gà Gà 2.1.1

Bảng điều khiển suy luận (thinking) cho Gemini 4 Neon và Carbon trên SillyTavern. Áp dụng cho "Chat Completion → Custom (OpenAI-compatible)" và Google Vertex AI.

## Bản chính thức 2.1.1 · BBQ Gà Gà

Tên hiển thị của extension cập nhật thành "Puppy ThinkLess · BBQ Gà Gà", bảng điều khiển thêm huy hiệu xiên nướng, và trên màn hình hẹp chú cún sẽ tự co giãn theo không gian khả dụng. Đường dẫn cài đặt không đổi, các thiết lập và lịch sử cũ vẫn được giữ nguyên.

## Bản chính thức 2.1.0 · Bảo vệ độ dài độc lập

Thêm chế độ "Chỉ bảo vệ preset" và ba mức cường độ bảo vệ. Hỗ trợ nhận diện yêu cầu độ dài trải nhiều dòng, chữ số tiếng Trung và khoảng độ dài. Khi cùng một tên thẻ xuất thành nhiều đoạn sẽ cộng dồn tổng số từ, có thể so sánh theo mức bảo vệ trong mục "Lịch sử → So sánh".

Đợi phản hồi hiện tại kết thúc, vào "Extensions → Manage Extensions" tìm Puppy ThinkLess, kiểm tra cập nhật và tải lại trang. Người dùng nhánh thử nghiệm hãy chuyển về `main` trước. Bản chính thức ưu tiên kế thừa cài đặt, tùy chọn bong bóng nổi và lịch sử của bản chính thức cũ, còn dữ liệu thử nghiệm giữ riêng. Chỉ khi chỉ có cài đặt bản thử nghiệm thì mới sao chép cài đặt và tắt tự động viết tiếp.

**Lưu ý khi nâng cấp:** Khi nâng từ 2.0.x, người dùng trước đó chọn "Ép nhẹ" sẽ kế thừa mức "Chỉ thống kê", tiếp tục chỉ yêu cầu LOW. Các chế độ cũ khác và cài mới mặc định chọn "Tiêu chuẩn". Công tắc bảo vệ vốn đang tắt sẽ giữ nguyên trạng thái tắt. Mức bảo vệ 2.1 đã chọn sẽ được giữ lại. Sau này khi chuyển chế độ suy luận, mức bảo vệ sẽ được ghi nhớ độc lập.

## Cách so sánh hiệu quả bảo vệ

1. Cố định model, preset và cùng một đầu vào, bật "Bảo vệ đoạn hiển thị của preset", kiểm tra xem "Nhận diện thẻ" đã chọn đúng chưa.
2. Chọn "Chỉ bảo vệ preset + Chỉ thống kê" để giữ nguyên thiết lập suy luận gốc, không chèn thêm yêu cầu độ dài. Sau đó thử "Chỉ bảo vệ preset + Tăng cường" để xem các đoạn hiển thị có được viết đầy đủ hơn không.
3. Giữ nguyên mức bảo vệ, chuyển sang "Ép nhẹ" để thử LOW, rồi dùng "Ép mạnh" để thử LOW kèm mục tiêu mềm. Mở "Lịch sử → So sánh" để đối chiếu tỷ lệ đạt chuẩn preset, thời gian chữ đầu chính văn và lượng token suy luận API báo cáo. Mỗi lượt tạo thực tế đều dùng hạn mức API riêng của bạn.

Mức "Tiêu chuẩn" nhắc giữ nguyên mục hiển thị, độ dài và định dạng. Mức "Tăng cường" nhắc thêm việc triển khai từng đoạn, tránh gộp hoặc lược bỏ. Mức "Chỉ thống kê" chỉ đối chiếu, không chèn lệnh độ dài.

## Bản 2.0.1 · Sửa lỗi thống kê streaming

- Khi SillyTavern liên kết được với phản hồi stream hiện tại, chú cún ưu tiên theo dõi phản hồi này. Các request chạy nền song song vẫn gửi và áp dụng thiết lập bình thường, nhưng không chiếm bảng điều khiển hay tính vào thống kê của phản hồi chính.
- Tương thích với phản hồi stream bị gắn nhầm nhãn JSON, sự kiện nhiều dòng và dữ liệu trả về phân mảnh. Khi việc đọc thống kê bị gián đoạn mà ST vẫn đang ra chữ, thanh trạng thái sẽ hiển thị theo tiến độ của ST. Sau khi ST kết thúc bình thường có thể đối chiếu lại độ dài preset từ phản hồi đó.
- "ST xuất chữ khoảng" là thời gian quan sát cục bộ, không tính vào so sánh thời gian chữ đầu của API. Lượng suy luận không lấy được sẽ giữ "—". Riêng quan sát cục bộ sẽ không kích hoạt tự động viết tiếp và cũng không lưu chính văn.
- Tham số giảm suy luận và prompt trong request được kiểm tra riêng. Nếu chưa xác nhận được mục nào sẽ báo riêng mục đó. Mức suy luận, prompt và logic chuyển tiếp Vertex cũ giữ nguyên.

## Tính năng trên bảng điều khiển

- **Điều khiển suy luận:** Bấm vào cả dòng để mở danh sách riêng, hỗ trợ Ép nhẹ, Ép mạnh, Viết trực tiếp, Ép bằng prompt, Chỉ bảo vệ preset và Tắt. Bấm Quay lại hoặc phím Esc để hủy chọn.
- **Cách tiêm tham số:** Với API tương thích OpenAI, khuyên dùng "Chế độ chung" sử dụng `reasoning_effort`. Nếu proxy hỗ trợ tham số Google, có thể chọn "Chế độ Google" để yêu cầu low và tắt tóm tắt suy luận qua `extra_body.google.thinking_config`. Extension mỗi lần chỉ tiêm một bộ tham số giảm. Khi dùng Vertex AI sẽ tự động hiện và khóa "Vertex gốc"; bản ST cũ vẫn cần backend hỗ trợ. Bảng điều khiển chỉ xác nhận được request gửi đi từ máy, không đảm bảo proxy thực thi đúng yêu cầu.
- **Kiểm tra preset:** Kiểm tra trong tin nhắn system và developer các cụm từ như tự kiểm tra nhiều vòng, lập kế hoạch lặp lại, so sánh nhiều phương án, rà soát toàn bộ lịch sử và lập kế hoạch nội bộ. Chỉ đưa ra nhắc nhở, không xóa sửa lệnh gốc. Kết quả chỉ phản ánh văn bản ST gửi đi lượt này, có thể báo nhầm hoặc bỏ sót.
- **Chẩn đoán độ trễ:** Bấm mở "Thời gian lượt này" để xem các mốc Gửi request, Nhận header, Chunk đầu tiên, Đoạn suy luận đầu, Chữ đầu chính văn và Hiện chữ trên ST. Thời gian tính từ lúc trình duyệt gửi request, gói giữ kết nối mạng có thể đến sớm hơn chính văn. Mốc cuối ước lượng qua lần cập nhật đầu tiên của vùng chính văn ST liên kết, chỉ hỗ trợ phản hồi gắn được với bộ xử lý stream. Giai đoạn không đo được sẽ hiện "—".
- **So sánh phương án:** Trong "Lịch sử → So sánh", xem dữ liệu từ bản 2.0 trở lên trong 50 lượt gần nhất trên trình duyệt này. Nhóm theo dòng model, kênh tham số, chế độ, mục tiêu mềm, trạng thái stream, mức bảo vệ và mục tiêu độ dài preset. Thời gian chữ đầu và lượng suy luận lấy trung vị của mẫu hoàn tất có số liệu (không tính ước lượng). Tỷ lệ đạt chuẩn preset lấy mẫu bật bảo vệ và có mục tiêu > 0 làm mẫu số. Phải hoàn tất bình thường, đóng đủ thẻ chỉ định và đạt mục tiêu độ dài mới tính là đạt. Alias model, các proxy và preset khác nhau có thể bị gộp chung nhóm, hãy cố giữ điều kiện thử nghiệm đồng nhất. Không tự gửi request để so sánh.

### Độ dài và tính trọn vẹn của preset

Bấm "Nhận diện thẻ" bên dưới "Bảo vệ đoạn hiển thị của preset" để mở trang chọn riêng. Mặc định là tự động nhận diện, cũng có thể chỉ định thủ công.

- **Tự động nhận diện:** Trước mỗi lượt gửi, tìm các mục ghi chép sáng tác, phân tích cốt truyện hiển thị trong chỉ thị system và developer lượt này, sau khi nhận phản hồi hiển thị sẽ đối chiếu thẻ thực tế. Không quét lịch sử chat user/assistant để đoán thẻ và không đếm phần tóm tắt suy luận riêng biệt. Khi không có ứng viên từ preset, chỉ khớp các tên phổ biến rõ ràng như `story-record`, `phan-tich-cot-truyen` (cùng các tên thẻ tiếng Trung gốc tương đương). Khi không chắc chắn sẽ báo "Chưa nhận diện", không lấy cả chính văn thay thế.
- **Chỉ định thủ công:** Bấm vào ứng viên để cố định, hoặc nhập tên thẻ rồi bấm "Dùng". Hỗ trợ nhập `story-record` hoặc `<story-record>`, tối đa 48 ký tự. Thẻ chỉ định thủ công sẽ giữ nguyên khi đổi preset, chuyển lại tự động mới nhận diện lại theo từng lượt. Lựa chọn có hiệu lực từ request tiếp theo, không tính lại lịch sử cũ.
- **Nhiều ứng viên:** Nếu phản hồi chỉ khớp một ứng viên thì tự động đối chiếu đoạn đó. Nếu khớp nhiều ứng viên khác nhau, đánh dấu "Khớp nhiều thẻ", không gộp số ký tự và khuyên chỉ định thủ công. Tự động nhận diện dựa trên quy tắc từ khóa và thẻ, các mẫu phức tạp có thể sót hoặc nhận nhầm.

Khi cùng một tên thẻ xuất thành nhiều đoạn sẽ cộng dồn số từ (đếm theo từ với tiếng Việt/Latin và theo ký tự với chữ Hán) trong các đoạn đó, không tính chính văn xen giữa, dấu câu và tên thẻ. Nếu xuất hiện ứng viên khác, lỗi lồng thẻ hoặc đoạn cuối chưa đóng thẻ thì không tính đạt chuẩn. Đặt mục tiêu trên bảng về 0 sẽ không chèn con số. Hỗ trợ nhận diện yêu cầu nhiều dòng kế cận, cùng các cách viết như "ít nhất 3000 chữ" (kể cả chữ số tiếng Trung) và khoảng độ dài "3000–4000 chữ". Khi mức tối thiểu trong preset cao hơn sẽ tự nâng mục tiêu; nếu có khoảng rõ ràng sẽ giới hạn mục tiêu trong khoảng đó. Nếu phát hiện giới hạn trên và dưới mâu thuẫn nhau, lượt này sẽ không chèn con số. Preset phức tạp có thể nhận nhầm, nên xem mục "Request lượt này" để kiểm chứng. Tổng độ dài đạt chuẩn không chứng minh từng đoạn riêng lẻ đều thỏa mãn yêu cầu độc lập.

### Chuyển chế độ và thời gian chờ chữ đầu

"Điều khiển suy luận" và "Cách tiêm tham số" được ghi nhớ riêng. Muốn thử nghiệm lại phương án cũ, hãy kiểm tra đồng thời cả hai mục này, mục tiêu mềm và preset. Request đã gửi đi sẽ không đổi theo thiết lập mới. Mở "Thời gian lượt này" để kiểm tra tổ hợp đã gửi lên ST lượt này. Tắt extension hoặc tắt thống kê sẽ dừng theo dõi trên bảng. Thời gian chữ đầu bao gồm thời gian chờ trước khi ra chữ, không thể chỉ dựa vào con số này để khẳng định lượng suy luận phía trên hay mức độ thực thi của proxy.

Mức bảo vệ và mức suy luận gốc được lưu riêng. Extension không hạ giới hạn output tối đa, không tự gửi lại khi thiếu độ dài. Độ dài và thẻ chỉ kiểm chứng được hình thức, không đảm bảo model viết đủ tình tiết, tuân thủ mọi quy tắc hay tránh bị cắt cụt từ phía máy chủ.

Có thể dùng Node.js 22.18 trở lên chạy `node tests/release.mjs` để kiểm thử mô phỏng cục bộ mà không cần API key.

## Cài đặt

Trong SillyTavern, vào "Extensions → Install Extension", dán đường dẫn bên dưới, cài xong tải lại trang và bấm vào bong bóng cún con.

```text
https://github.com/Despolca/BBQ.git
```

Khi cài thủ công, đặt thư mục chứa `manifest.json` vào thư mục `extensions` của người dùng hiện tại. Chỉ chọn một trong hai cách cài để tránh tải trùng lặp.

## v1.6.0 · Cún con lẩm bẩm

Mở bảng điều khiển cún con, vào "Cài đặt thêm → Thanh trạng thái trực tiếp" để tìm mục "Cún con lẩm bẩm". Mặc định bật, chọn mức "Vừa phải". Tắt mục này đi thì thanh trạng thái vẫn hiển thị số liệu trực tiếp.

Trong lúc tạo câu trả lời, thanh trạng thái thỉnh thoảng chuyển sang hai dòng thoại căn giữa của chú cún. Mỗi lần hiện khoảng 3 giây, chuyển về thống kê mới nhất rồi đếm ngẫu nhiên lại. Các trạng thái đứng chữ, báo lỗi, chuyển viết tiếp, đang hoàn tất và hoàn tất được ưu tiên hiển thị. Khi mở bảng lớn hoặc rời tab hiện tại sẽ tạm dừng phát thoại.

| Tần suất | Khoảng thời gian hiện thống kê giữa hai lần lẩm bẩm |
| --- | --- |
| Ít nói | 35–60 giây |
| Vừa phải | 15–35 giây |
| Lắm lời | 8–15 giây |

Tích hợp sẵn 300 câu, xáo trộn ngẫu nhiên, phát hết một lượt mới trộn lại. Bấm "Tự viết" để thêm câu thoại riêng. Mỗi dòng một câu, dùng `/` tách thành hai vế trên dưới (bản tiếng Việt hỗ trợ tối đa 24 ký tự mỗi vế, ví dụ `Cún đang cố hết sức/Kiếm hộp pate hôm nay`). Khi số lượng câu thay đổi sẽ tự trộn lại. Xóa trống ô nhập để quay về kho câu sẵn có.

Cún con lẩm bẩm chỉ hiển thị cục bộ trên trình duyệt; thiết lập, câu tự viết và tiến độ rút câu được lưu trong trang ST của trình duyệt hiện tại. Không gửi cho model, không ghi vào khung chat và không tốn thêm token.

## Cập nhật v1.5.1

Đầu thanh trạng thái tiếp giáp với chú cún đổi sang nối thẳng, hai dòng căn đều hai bên trái phải, bỏ dấu chấm ngăn cách sau thời gian chữ đầu. Cơ chế phát hiện đứng chữ tham chiếu đồng thời cả gói API và tiến độ stream của ST để giảm báo nhầm khi mạng đệm dữ liệu theo đợt.

## v1.5.0 · Thanh trạng thái trực tiếp

Thêm thanh trạng thái trực tiếp hai dòng, mặc định bật. Có thể tắt riêng trong "Cài đặt thêm → Thanh trạng thái trực tiếp", tùy chọn lưu trên trình duyệt hiện tại. Cần bật "Đọc thống kê usage" và chọn chế độ khác "Tắt". Khi mở bảng lớn thanh sẽ nhường chỗ, đóng bảng lại sẽ tiếp tục hiện. Tự thu gọn sau 5 giây kể từ khi kết thúc.

- Dòng đầu hiện trạng thái và tổng thời gian. Sau khi chính văn stream bắt đầu, nếu liên tục 10 giây không có mảnh dữ liệu hay tiến triển mới sẽ chuyển sang hiện thời gian đứng chữ, và tự quay lại khi có chữ mới. Không báo đứng chữ khi đang chờ chữ đầu hoặc đang suy luận riêng. Nếu không liên kết được bộ xử lý stream của ST thì chỉ phán đoán theo gói trả về. Riêng thông báo đứng chữ không tự gửi request; công tắc tự viết tiếp sau 10 giây vẫn mặc định tắt.
- Dòng hai hiện ước lượng đoạn suy luận hoặc usage API khi đang nghĩ; sau khi bắt đầu chính văn sẽ hiện thời gian chữ đầu và ước lượng output tích lũy. Thời gian chữ đầu tính theo lúc trình duyệt nhận mảnh chính văn. Request non-streaming không có số liệu chữ đầu thời gian thực.
- `≈` là ước lượng thô cục bộ, `T` là token, `k` là nghìn. Ước lượng output bao gồm đoạn preset và thẻ trong kênh chính văn, không gồm đoạn suy luận riêng biệt. Khi kết thúc ưu tiên hiển thị tổng output từ API hoặc lượng output ứng viên của Vertex (cách tính có thể khác nhau). Nếu không trả về usage sẽ giữ ước lượng, không có dữ liệu thì hiện "—".
- Thanh trạng thái di chuyển theo chú cún, tự chọn phía còn đủ chỗ; nếu cả hai bên đều chật sẽ chuyển lên trên hoặc xuống dưới. Thanh không chặn thao tác chat và không lưu nguyên văn phản hồi.

## Cập nhật v1.4.0

- Thêm hỗ trợ Gemini 4 Carbon. Chỉ cần chọn đúng model ID mà proxy cung cấp, extension tự nhận diện `gemini-4-carbon`, `pg-gemini-4-carbon`, `google/gemini-4-carbon` và `4carbon`. Các alias khác có thể điền vào "Cài đặt thêm → Model ID bổ sung". Extension không sửa đổi model ID.
- Neon và Carbon dùng chung cài đặt bảng điều khiển. Cả hai đều hỗ trợ giảm suy luận, nhắc độ dài preset, thống kê và tùy chọn viết tiếp khi đứng chữ. Lịch sử mới sẽ ghi rõ dòng model nhận diện được, lịch sử cũ giữ nguyên.
- API tương thích OpenAI tùy chỉnh chỉ cần cập nhật extension. Các máy chủ đang dùng bản patch Vertex cũ vui lòng xem bước nâng cấp bên dưới.

## Cập nhật v1.3.1

Người dùng cài qua đường dẫn kho Git hãy vào "Extensions → Manage Extensions" tìm Puppy ThinkLess, bấm cập nhật rồi tải lại trang. Từ bản 1.3.0 đã bật cờ `auto_update`, thời điểm kiểm tra và cập nhật thực tế tùy theo thiết lập ST. Bản cài từ file ZIP không có lịch sử cập nhật Git.

- Mở bảng cún con, vào "Cài đặt thêm → Kích thước bong bóng" kéo thanh trượt, chú cún bên cạnh sẽ xem trước đúng kích thước thực. Mặc định 44 px, chỉnh được từ 28–80 px. Kích thước lưu theo trình duyệt. "Khôi phục mặc định" chỉ đặt lại kích thước, "Đặt lại vị trí" giữ nguyên kích thước đã chọn.
- Thống kê suy luận tương thích thêm nhiều trường dữ liệu proxy và chuỗi số. Khi có mục suy luận từ API sẽ ưu tiên hiển thị số đo thực, kể cả khi trả về 0 rõ ràng. Khi thiếu mục riêng nhưng có đoạn suy luận đọc được sẽ hiện "≈" và "Chỉ ước lượng theo đoạn trả về". Lịch sử cũng phân biệt rõ ước lượng và số đo thực.
- Ước lượng chỉ tính phần văn bản hoặc tóm tắt suy luận trả về, ước tính thô mỗi 4 ký tự ASCII khoảng 1 token và mỗi ký tự khác khoảng 1 token. Tóm tắt có thể ngắn hơn suy luận thực tế rất nhiều, không dùng để kết luận đạt chuẩn hay tính phí. Không có đoạn đọc được sẽ hiện "—". Không suy ngược lượng suy luận từ tổng output, thời gian chữ đầu hay chính văn preset, và không tính bù cho lịch sử cũ.

## Cập nhật v1.3.0

- **Mức chọn nhanh:** `0`, `128`, `256`. Người dùng trước đây chọn 32 hoặc 64 khi vào bản mới lần đầu sẽ chuyển về 0, các mức khác giữ nguyên. Mức 0 chỉ yêu cầu cố gắng bỏ qua suy luận gốc, API vẫn dùng bậc được hỗ trợ nên thực tế có thể vượt quá. Usage không trả về sẽ hiện "—".
- **Độ dài preset:** Chỉnh được dưới mục "Bảo vệ đoạn hiển thị của preset", mặc định 1500 từ. Khi bật sẽ tự đối chiếu thẻ hiển thị và số từ. "Ép mạnh", "Ép bằng prompt" và "Viết trực tiếp" sẽ chèn thêm yêu cầu giữ nguyên. Xem chi tiết ở mục "Độ dài và tính trọn vẹn của preset" bên trên.
- **Lịch sử:** Mặc định lưu thống kê 50 request khớp gần nhất trên cùng trình duyệt và cùng trang ST. Bấm "Lịch sử" để xem, xóa từng dòng hoặc bấm hai lần liên tiếp để xóa sạch. Thông tin gồm thời gian, loại kênh, chế độ, mục tiêu, usage, đếm preset, thời gian và trạng thái. Người dùng chung trình duyệt và trang ST cũng thấy các thống kê này. Tắt thống kê usage sẽ không lưu thêm.
- **Tự viết tiếp sau 10 giây đứng chữ:** Mặc định tắt. Có thể bật sau khi bật thống kê usage. Chỉ áp dụng cho chat đơn, 1 ứng viên, dạng stream với phản hồi thường, tạo lại (regenerate) và lướt (swipe). Khi đã có chính văn viết tiếp được mà liên tục 10 giây không có nội dung mới, extension dừng luồng cũ, đợi ST hoàn tất rồi gọi nút "Continue" tích hợp. Có thể phát sinh thêm chi phí. Mỗi phản hồi gốc chỉ kích hoạt tối đa một lần, bản thân lượt viết tiếp sẽ không kích hoạt lại. Bỏ qua khi đang chờ chữ đầu, mới nhận suy luận, người dùng dừng thủ công, đổi đoạn chat, ô nhập đang có nháp, có tool call hoặc phát hiện ùn ứ ở giao diện. Đệm mạng cũng có thể gây nhận nhầm, và lượt viết tiếp có thể bị lặp hoặc nối chưa mượt.

## Vertex AI

Chọn nguồn Google Vertex AI trong SillyTavern, dùng đầy đủ model ID `gemini-4-neon` hoặc `gemini-4-carbon`. Giữ nguyên xác thực và khu vực (region) của ST. Extension xử lý được mảnh stream gốc và usage trả về của Vertex. Output ứng viên và lượng suy luận hiển thị riêng. Vertex không dùng `stream_options` của OpenAI.

Backend SillyTavern 1.19.0 chỉ chuyển tiếp cấu hình thinking cho một số model cũ, và phản hồi non-streaming mặc định bị mất usage. Khi chưa hỗ trợ backend, vẫn có thể dùng mục tiêu mềm và thống kê stream; "Yêu cầu LOW" chỉ biểu thị phía client đã gửi yêu cầu. [Tài liệu Neon của Google](https://docs.cloud.google.com/gemini/platform/models/guides/gemini-4-neon) liệt kê các bậc được hỗ trợ.

### Bản patch backend SillyTavern tùy chọn

Chỉ dành cho quản trị viên máy chủ Vertex dùng bản backend cũ nêu trên. Extension không tự động sửa mã nguồn ST. Nếu ST đã hỗ trợ sẵn model bạn chọn, hãy bỏ qua. Cần sao lưu `src/endpoints/backends/chat-completions.js` trước. Chạy bộ lệnh tương ứng tại thư mục gốc ST (điều chỉnh đường dẫn theo thư mục user thực tế), không ép áp dụng nếu bước `--check` báo lỗi.

**Nếu đã cài bản patch Neon v1.3.x**, chỉ cần áp dụng bản patch nâng cấp:

```sh
git apply --check --ignore-space-change data/default-user/extensions/BBQ/vertex-carbon-upgrade.patch
git apply --ignore-space-change data/default-user/extensions/BBQ/vertex-carbon-upgrade.patch
```

**Nếu chưa từng cài patch**, dùng bản patch đầy đủ:

```sh
git apply --check --ignore-space-change data/default-user/extensions/BBQ/vertex-low.patch
git apply --ignore-space-change data/default-user/extensions/BBQ/vertex-low.patch
```

Khởi động lại dịch vụ SillyTavern để có hiệu lực. Patch chỉ chuyển tiếp LOW và usage non-streaming cho các request Vertex Neon và Carbon do extension đánh dấu. Trước khi nâng cấp ST có thể gỡ patch bằng lệnh `git apply -R --ignore-space-change data/default-user/extensions/BBQ/vertex-low.patch`. Sau khi cập nhật ST hãy kiểm tra lại tính tương thích.

## Bong bóng nổi

- Bấm vào chú cún để mở bảng điều khiển, nhấn giữ và kéo để đổi vị trí. Vị trí được lưu theo tỷ lệ màn hình trên trình duyệt hiện tại. Trên màn hình hẹp bảng sẽ căn giữa, đóng bảng lại chú cún sẽ hiện lại.
- Bấm biểu tượng ghim để cố định bảng, tiện theo dõi usage lúc chat. Khi chưa ghim, bấm ra ngoài bảng sẽ tự đóng. Cũng có thể bấm dấu đóng góc trên phải hoặc phím Esc.
- Khi thanh trạng thái mở, chấm tròn màu xám là đang chờ, vàng là đang nghĩ, hồng là đang xuất chữ, xanh lá là hoàn tất, cam đỏ là đang đứng chữ, vượt mục tiêu hoặc có lỗi. Xem chi tiết trong bảng điều khiển.
- Trong "Extensions → Puppy ThinkLess · BBQ Gà Gà" có thể ẩn bong bóng, mở bảng hoặc đặt lại vị trí. Trong "Cài đặt thêm" có thể chỉnh tùy chọn thống kê và tên model tùy chỉnh.

## Chọn chế độ

| Chế độ | `reasoning_effort` ở Chế độ chung | Chèn thêm prompt |
| --- | --- | --- |
| Tắt | Giữ nguyên thiết lập gốc | Không |
| Ép nhẹ (mặc định) | `low` | Tùy mức bảo vệ |
| Chỉ bảo vệ preset | Giữ nguyên thiết lập gốc | Tùy mức bảo vệ |
| Ép mạnh | `low` | Có |
| Ép bằng prompt | Giữ nguyên thiết lập gốc | Có |
| Viết trực tiếp | `low` | Có, không đặt mục tiêu mềm |

Khi coi trọng các đoạn hiển thị của preset, có thể dùng "Ép nhẹ" làm mốc chuẩn trước, rồi thử "Ép mạnh" hoặc "Viết trực tiếp". Mục tiêu mềm chọn nhanh `0`, `128`, `256` hoặc nhập số nguyên từ 0 đến 8192. Prompt chỉ thêm vào bản sao tin nhắn system của lượt gửi hiện tại, preset gốc không bị lưu đè hay thay đổi.

Suy luận nội bộ gốc của model khác với phần tóm tắt, giải thích hay chính văn hiển thị mà preset yêu cầu viết vào phản hồi. Extension không chặn hay cắt xén các đoạn này, không trích xuất suy luận ẩn của model và không thay đổi bộ phân tích reasoning, regex hay thiết lập thu gọn của ST. Việc model có tạo đủ hay giao diện có hiển thị trọn vẹn hay không phụ thuộc vào model, phía máy chủ và cài đặt cục bộ. Nếu thấy thiếu đoạn, hãy thử "Ép nhẹ" trước, sau đó kiểm tra giới hạn output, thẻ reasoning và regex hiển thị.

## Thống kê suy luận gốc · v1.1.0

- "Thực tế / Mục tiêu mềm" đối chiếu lượng token suy luận gốc API báo cáo với mục tiêu mềm đã gửi. Khi mục tiêu bằng 0 sẽ ẩn thanh tỷ lệ. Thanh ngang thể hiện tỷ lệ usage đã trả về so với mục tiêu; khi vượt quá, thanh sẽ đầy kịch trần còn con số vẫn tiếp tục hiển thị. "Ép nhẹ" không có mục tiêu số.
- "Chờ chữ đầu chính văn" đếm giờ liên tục. Chỉ khi API gửi về mảnh suy luận riêng mới hiện "Đã nhận đoạn suy luận". Khi bắt đầu chính văn sẽ hiện "Đang xuất chính văn". Khi yêu cầu stream liên tục 5 giây không có nội dung mới sẽ hiển thị số giây đứng chữ.
- Ba mốc thời gian đều tính từ lúc gửi request. Khi không trả về mảnh suy luận riêng, mốc "Suy luận đầu" hiện "—". Request non-streaming chỉ thống kê tổng thời gian. Hàng đợi, mạng và bộ đệm proxy đều có thể làm tăng thời gian chờ.
- Chỉ dùng số đếm API báo cáo, không suy đoán theo số chữ hay thời gian. Nhiều proxy chỉ trả về usage ở khung dữ liệu cuối. Nếu không thấy trả về, hãy thử bật "Cài đặt thêm → Kèm thống kê usage khi stream" rồi tạo lại. Khi chạm giới hạn output, bị dừng hoặc gặp lỗi bảng sẽ thông báo; extension không cắt cụt phản hồi khi vượt mục tiêu mềm.
- Bảng điều khiển đã bỏ phần xem trước prompt. Nhắc định dạng preset vẫn bật tắt riêng được.

## Cách kiểm chứng hiệu quả

- Mặc định quan sát cục bộ bản sao phản hồi của các request khớp, hiển thị lượng suy luận gần nhất, tổng output và thời gian chờ chữ đầu khi stream. Tổng output có thể bao gồm cả suy luận, không được coi là độ dài chính văn. Chỉ khi API báo rõ số 0 mới hiện 0.
- Nếu API stream thiếu thống kê, có thể bật "Kèm thống kê usage khi stream". Nếu gặp lỗi tham số hãy tắt mục này trước. Nếu proxy từ chối `reasoning_effort`, hãy chọn "Ép bằng prompt". Proxy cũng có thể âm thầm bỏ qua tham số.
- Dòng "Đã đặt low" trên bảng chỉ cho biết đã ghi vào request của ST, không chứng minh được proxy thực sự thực thi. Nên dùng cùng một đầu vào thử bật và tắt vài lần để so sánh lượng suy luận, thời gian chữ đầu và độ đầy đủ của các đoạn hiển thị. Extension không tự thử lại hay gọi thêm model.
- Trong "Cài đặt thêm" có thể điền thêm một model ID đầy đủ. Cấu hình request body bổ sung chỉ áp dụng cho API Custom. Trường `reasoning_effort` sẵn có trong request body bổ sung sẽ được ghi đè tạm thời khi bật chế độ giảm, các tham số khác giữ nguyên. Nếu đã có cấu hình thinking xung đột hoặc quy tắc loại trừ, extension sẽ bỏ qua việc giảm và thông báo.

[Tham số Thinking của Google](https://aistudio.google.com/docs/thinking) · [Ánh xạ tương thích OpenAI](https://aistudio.google.com/docs/openai)

[Bảng bậc model của Google](https://docs.cloud.google.com/gemini/platform/models/gemini/choosing-a-model) ghi nhận mức thấp nhất của cả Neon và Carbon đều là LOW. Mục tiêu mềm không có cam kết cứng. Hạ giới hạn tổng output có thể làm cụt chính văn. Extension không sửa đổi `max_tokens` hay `max_completion_tokens`.

## Quyền riêng tư và tương thích

Phát triển theo sự kiện chat completion và logic gộp YAML của SillyTavern 1.19.0. Extension lưu tùy chọn bảng điều khiển cùng ST. Mô-đun thống kê chỉ đọc bản sao phản hồi tạo sinh khớp ngay trong trang hiện tại, chỉ lưu lịch sử thống kê trên trình duyệt cục bộ, không lưu nguyên văn hội thoại, không đọc API key và không tải dữ liệu lên trang khác. Sau khi tắt chế độ extension, các request tiếp theo giữ nguyên trạng thái gốc.
