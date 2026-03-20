export default async function orderRequest(req, res) {
  try {
    //원래 백단에서 처리하는 부분을 그대로 살리기 위해 해당 방식으로 결제처리 진행
    //데이터를 보유한채 리다이렉트 후 데이터 처리 후 다시 프론트로 돌아오도록
    res.writeHead(307, {
      Location:
        process.env.MASTER_URL + "/api/v2/payment?type=pay_after&is_mobile=0",
    });
    res.end();
  } catch (err) {
    res.status(500).send({ error: "failed to fetch data" });
  }
}
