
import { json, redirect } from "@remix-run/node";
import type { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { useLoaderData, useSubmit, Form } from "@remix-run/react";
import {
  Page,
  Layout,
  Card,
  Text,
  Button,
  BlockStack,
  InlineStack,
  Box,
} from "@shopify/polaris";
import { useState } from "react";

// --- LOGIC PHÍA SERVER ---

// Giả lập cơ sở dữ liệu. Trong thực tế, bạn sẽ lấy dữ liệu này từ file `db.server.ts`
const MOCK_DB = {
  settings: {
    isEnabled: true,
    bannerText:
      "We use cookies to improve your experience. By continuing to browse, you agree to our cookie policy.",
    acceptButtonText: "Accept",
    declineButtonText: "Decline",
    backgroundColor: "#F1F1F1",
    textColor: "#333333",
    buttonColor: "#008060",
    buttonTextColor: "#FFFFFF",
  },
};

// Hàm Loader: Chạy trên server TRƯỚC KHI trang được hiển thị.
// Nhiệm vụ: Lấy cài đặt hiện tại của banner từ CSDL và gửi cho giao diện.
export const loader = async ({ request }: LoaderFunctionArgs) => {
  // Trong thực tế, bạn sẽ có logic để lấy cài đặt từ CSDL thật.
  // Ví dụ: const settings = await db.settings.findFirst(...);
  const settings = MOCK_DB.settings;
  return json(settings);
};

// Hàm Action: Chạy trên server KHI người dùng gửi một Form.
// Nhiệm vụ: Nhận dữ liệu mới từ giao diện và lưu nó vào CSDL.
export const action = async ({ request }: ActionFunctionArgs) => {
  const formData = await request.formData();
  const updates = Object.fromEntries(formData);

  console.log("Đã nhận dữ liệu để lưu:", updates);

  // Cập nhật trạng thái isEnabled
  MOCK_DB.settings.isEnabled = updates.isEnabled === "true";

  // Trong thực tế, bạn sẽ lưu vào CSDL.
  // Ví dụ: await db.settings.update({ where: ..., data: updates });

  // Sau khi lưu, không cần trả về dữ liệu gì cả.
  return json({ ok: true });
};

// --- GIAO DIỆN PHÍA CLIENT (REACT COMPONENT) ---

export default function Index() {
  // Lấy dữ liệu đã được fetch bởi hàm `loader` ở trên.
  const initialSettings = useLoaderData<typeof loader>();
  const submit = useSubmit();

  // Dùng `useState` để quản lý trạng thái của các cài đặt trên giao diện.
  // Khi người dùng thay đổi màu sắc, text,... state này sẽ cập nhật.
  const [settings, setSettings] = useState(initialSettings);

  const handleToggle = () => {
    const newIsEnabled = !settings.isEnabled;
    // Cập nhật giao diện ngay lập tức
    setSettings((prev) => ({ ...prev, isEnabled: newIsEnabled }));
    // Gửi trạng thái mới lên server để lưu lại
    submit({ isEnabled: newIsEnabled.toString() }, { method: "post" });
  };

  return (
    <Page>
      <BlockStack gap="500">
        <Layout>
          <Layout.Section>
            <Card>
              <BlockStack gap="500">
                <Text variant="headingXl" as="h2">
                  Welcome to Smart Consent Bar
                </Text>
                <Text as="p">
                  Enable the consent bar to comply with privacy regulations like
                  GDPR and CCPA. Manage all your settings here.
                </Text>
                <InlineStack align="start">
                  <Button primary size="large" onClick={handleToggle}>
                    {settings.isEnabled ? "Disable Banner" : "Enable Banner"}
                  </Button>
                </InlineStack>
              </BlockStack>
            </Card>
          </Layout.Section>
          <Layout.Section>
            <Card>
              <BlockStack gap="400">
                <Text variant="headingMd" as="h3">
                  Live Preview
                </Text>
                <Box
                  padding="400"
                  background="bg-surface-secondary"
                  borderRadius="200"
                >
                  {/* Đây là component xem trước, style của nó được điều khiển bởi state */}
                  <div
                    style={{
                      padding: "1.5rem",
                      backgroundColor: settings.backgroundColor,
                      borderRadius: "8px",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      flexWrap: "wrap",
                      gap: "1rem",
                    }}
                  >
                    <p
                      style={{
                        color: settings.textColor,
                        margin: 0,
                        flex: "1 1 300px",
                        fontSize: "14px",
                      }}
                    >
                      {settings.bannerText}
                    </p>
                    <div style={{ display: "flex", gap: "1rem" }}>
                      <button
                        style={{
                          padding: "0.8rem 1.5rem",
                          border: "none",
                          borderRadius: "6px",
                          backgroundColor: "#E1E1E1",
                          color: "#333",
                        }}
                      >
                        {settings.declineButtonText}
                      </button>
                      <button
                        style={{
                          padding: "0.8rem 1.5rem",
                          border: "none",
                          borderRadius: "6px",
                          backgroundColor: settings.buttonColor,
                          color: settings.buttonTextColor,
                          fontWeight: "bold",
                        }}
                      >
                        {settings.acceptButtonText}
                      </button>
                    </div>
                  </div>
                </Box>
              </BlockStack>
            </Card>
          </Layout.Section>
        </Layout>
      </BlockStack>
    </Page>
  );

}
