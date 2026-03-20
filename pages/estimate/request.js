import { Box, Text, Input, Link, Checkbox, Center } from '@chakra-ui/react';
import BaseLayout from '../../components/base_layout';
import React, { useCallback, useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import { GetCookie } from '../../provider/common';
import { estimateCntState } from '../../atoms/state';
import { getEstimateData } from '../api/estimate';
import { useRecoilState } from 'recoil';
import { getUserInfo } from '../../provider/auth';
import { isMemberCheck } from '../../provider/auth';

const Jexcel = dynamic(() => import('../../components/jexcel'), { ssr: false });

export default function EsimateRequest() {
    const router = useRouter();
    const { query } = router;
    const [isAgree, setIsAgree] = useState(1);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [company, setCompany] = useState('');
    const [user, setUser] = useState({
        user_name: '',
        user_tel: '',
        user_company: '',
        writer_email: '',
    });
    const [estimateCnt, setEstimateCnt] = useRecoilState(estimateCntState);

    useEffect(() => {
        isMemberCheck();
        (async () => {
            const res = await getUserInfo();
            const loginInfo = {
                user_name: res.mb_name,
                writer_email: res.mb_email,
                user_company: res.mb_nick,
                user_tel: res.mb_tel,
            };
            setUser(loginInfo);
            setName(res.mb_name);
            setPhone(res.mb_tel);
            setEmail(res.mb_email);
            setCompany(res.mb_nick);
        })();
    }, []);

    // 견적내역 수량 추가
    const addEstimateCnt = async () => {
        const estimateList = await getEstimateData();
        setEstimateCnt(estimateList.length);
    };

    // 동의박스
    const handleAgree = useCallback((e) => {
        let checked = e.target.checked;

        // 체크되어있으면 추가
        if (checked === true) {
            setIsAgree(1);
        } else {
            setIsAgree(0);
        }
    });

    // input 값 함수
    const handleUserName = useCallback((e) => {
        user.user_name = e.target.value;
        setName(e.target.value);
        setUser(user);
    });
    const handleEmail = useCallback((e) => {
        user.writer_email = e.target.value;
        setEmail(e.target.value);
        setUser(user);
    });
    const handleCompanyName = useCallback((e) => {
        user.user_company = e.target.value;
        setCompany(e.target.value);
        setUser(user);
    });
    const handlePhoneNum = useCallback((e) => {
        user.user_tel = e.target.value;
        setPhone(e.target.value);
        setUser(user);
    });
    const handleWord = useCallback((e) => {
        const special = /[\s\{\}\[\]\/?.,;:|\)*~`!^\_+<>@\#$%&\\\=\(\'\"]/g;
        const character = /[a-z|ㄱ-ㅎ|ㅏ-ㅣ|가-힣]/g;
        const ele = e.target;

        if (special.test(ele.value)) {
            ele.value = ele.value.replace(special, '');
            alert('특수문자는 입력할 수 없습니다.');
        } else if (character.test(ele.value)) {
            ele.value = ele.value.replace(character, '');
            alert('문자는 입력할 수 없습니다.');
        }
    });
    return (
        <BaseLayout>
            <Box className="base_container">
                {query.type === 'manual' ? <img src="/images/combine.png" /> : ''}
                {/* info-box */}
                <Box className="estimate-request__info-box">
                    <Text>엑셀 파일에서 복사후 붙여넣기도 가능합니다</Text>
                    <Text>1. 제조사 부품번호와 제조사, 수량을 정확하게 입력해주세요.</Text>
                    <Text>
                        2. 요청이후 판다봇 견적은 3분이내 완료되며 완료여부는 메일 또는 알림톡으로 알려드립니다.
                    </Text>
                    <Text>3. 견적내역에서 확인하고 관리하세요.</Text>
                    <Text>4. 엑셀로 다운로드도 받을 수 있어요.</Text>
                    <Text>5. 장바구니 이동 후 주문 해보세요.</Text>
                </Box>
                {/* user-info-input */}

                <Center>
                    <Box className="estimate-request__user-info">
                        <Text className="estimate-request__user-info__title">요청자 정보</Text>
                        <Box className="estimate-request__user-info__input-box">
                            <Box className="estimate-request__input-container">
                                <Box className="estimate-request__input-container-box">
                                    <Text width="50px">*이름</Text>

                                    <Input width="250px" onChange={handleUserName} value={name} />
                                </Box>
                                <Box className="estimate-request__input-container-box">
                                    <Text width="50px">*이메일</Text>
                                    <Input width="250px" onChange={handleEmail} value={email} />
                                </Box>
                            </Box>
                            <Box className="estimate-request__input-container">
                                <Box className="estimate-request__input-container-box">
                                    <Text width="50px">*연락처</Text>
                                    <Input
                                        width="250px"
                                        placeholder="예)010-1234-1234"
                                        onChange={handlePhoneNum}
                                        onKeyUp={handleWord}
                                        value={phone}
                                    />
                                </Box>
                                <Box className="estimate-request__input-container-box">
                                    <Text width="50px">업체명</Text>
                                    <Input width="250px" onChange={handleCompanyName} value={company} />
                                </Box>
                            </Box>
                            <Box width="100%" display="flex" justifyContent="center">
                                <Box className="flex-center" marginLeft="40px">
                                    <Checkbox
                                        className="estimate-request__checkbox"
                                        value={isAgree}
                                        onChange={handleAgree}
                                        defaultIsChecked
                                    />
                                    <Link href="/policy/privacy" isExternal={true} color="blue">
                                        개인정보 취급방침
                                    </Link>
                                    <Text>에 동의합니다</Text>
                                </Box>
                            </Box>
                        </Box>
                    </Box>
                </Center>
                <Jexcel isAgree={isAgree} addEstimateCnt={addEstimateCnt} user={user} type={query.type} />
            </Box>
        </BaseLayout>
    );
}
