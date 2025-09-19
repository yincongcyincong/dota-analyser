import React, { useState, useEffect, useRef } from 'react';

const MAP_SIZE = 512; // 地图尺寸

export default function Eye() {
    const [matchIds, setMatchIds] = useState('');
    const [teamFilter, setTeamFilter] = useState('all');
    const [timeStart, setTimeStart] = useState('');
    const [timeEnd, setTimeEnd] = useState('');
    const [wards, setWards] = useState([]);
    const tooltipRef = useRef();

    const typeColor = { radiant: 'lime', dire: 'red' };

    const formatTime = (timeSec) => {
        const sign = timeSec < 0 ? '-' : '';
        const absTime = Math.abs(timeSec);
        const minutes = Math.floor(absTime / 60);
        const seconds = Math.floor(absTime % 60);
        return `${sign}${minutes}:${seconds.toString().padStart(2, '0')}`;
    };

    const loadMatches = async () => {
        const ids = matchIds.split(',').map(m => m.trim());
        let allWards = [];

        for (const matchId of ids) {
            try {
                const res = await fetch(`https://api.opendota.com/api/matches/${matchId}`);
                const data = await res.json();

                data.players.forEach(player => {
                    const obs_logs = player.obs_log || [];
                    obs_logs.forEach(log => {
                        allWards.push({
                            match_id: matchId,
                            hero_id: player.hero_id,
                            player_slot: player.player_slot,
                            team: player.player_slot < 5 ? 'radiant' : 'dire',
                            type: 'Observer',
                            time: log.time,
                            x: log.x,
                            y: log.y,
                            account_id: player.account_id
                        });
                    });

                    const sen_logs = player.sen_log || [];
                    sen_logs.forEach(log => {
                        allWards.push({
                            match_id: matchId,
                            hero_id: player.hero_id,
                            player_slot: player.player_slot,
                            team: player.player_slot < 5 ? 'radiant' : 'dire',
                            type: 'Sentry',
                            time: log.time,
                            x: log.x,
                            y: log.y,
                            account_id: player.account_id
                        });
                    });
                });
            } catch (e) {
                console.error('加载 match_id 失败:', matchId, e);
            }
        }

        setWards(allWards);
    };

    const handleMouseEnter = (e, ward) => {
        const tooltip = tooltipRef.current;
        tooltip.style.display = 'block';
        tooltip.style.left = e.pageX + 10 + 'px';
        tooltip.style.top = e.pageY + 10 + 'px';
        tooltip.innerHTML = `
      Match: ${ward.match_id} <br>
      Time: ${formatTime(ward.time)} <br>
      Hero ID: ${ward.hero_id} <br>
      Player Slot: ${ward.player_slot} <br>
      Team: ${ward.team} <br>
      Type: ${ward.type} <br>
      AccountId: ${ward.account_id}
    `;
    };

    const handleMouseLeave = () => {
        tooltipRef.current.style.display = 'none';
    };

    const filteredWards = wards.filter(ward => {
        const wardMinute = ward.time / 60;
        const start = timeStart === '' ? -999 : parseInt(timeStart);
        const end = timeEnd === '' ? 999 : parseInt(timeEnd);
        if (wardMinute < start || wardMinute >= end) return false;
        if (teamFilter !== 'all' && ward.team !== teamFilter) return false;
        return true;
    });

    return (
        <div style={{ fontFamily: 'Arial, sans-serif' }}>
            <h1>Dota 2 眼位可视化</h1>
            <div id="controls" style={{ marginTop: 10 }}>
                <input
                    type="text"
                    placeholder="输入 match_id，用逗号分隔"
                    style={{ width: 250 }}
                    value={matchIds}
                    onChange={e => setMatchIds(e.target.value)}
                />
                <select value={teamFilter} onChange={e => setTeamFilter(e.target.value)}>
                    <option value="all">全部</option>
                    <option value="radiant">天辉</option>
                    <option value="dire">夜魇</option>
                </select>
                <input
                    type="number"
                    placeholder="开始分钟"
                    style={{ width: 80 }}
                    value={timeStart}
                    onChange={e => setTimeStart(e.target.value)}
                />
                <input
                    type="number"
                    placeholder="结束分钟"
                    style={{ width: 80 }}
                    value={timeEnd}
                    onChange={e => setTimeEnd(e.target.value)}
                />
                <button onClick={loadMatches}>加载比赛</button>
            </div>

            <div
                id="map"
                style={{
                    position: 'relative',
                    width: MAP_SIZE,
                    height: MAP_SIZE,
                    background: "url('map.jpg') no-repeat center/cover",
                    border: '1px solid #ccc',
                    marginTop: 150,
                    marginLeft: 250
                }}
            >
                {filteredWards.map((ward, idx) => {
                    const xPos = ward.x / 255 * MAP_SIZE;
                    const yPos = MAP_SIZE - (ward.y / 255 * MAP_SIZE);
                    return (
                        <div
                            key={idx}
                            className="ward"
                            style={{
                                position: 'absolute',
                                width: 10,
                                height: 10,
                                borderRadius: '50%',
                                cursor: 'pointer',
                                backgroundColor: typeColor[ward.team],
                                left: xPos,
                                top: yPos
                            }}
                            onMouseEnter={e => handleMouseEnter(e, ward)}
                            onMouseLeave={handleMouseLeave}
                        />
                    );
                })}
            </div>
            <div
                ref={tooltipRef}
                className="tooltip"
                style={{
                    position: 'absolute',
                    background: 'rgba(0,0,0,0.8)',
                    color: 'white',
                    padding: '4px 8px',
                    borderRadius: 4,
                    pointerEvents: 'none',
                    fontSize: 12,
                    display: 'none'
                }}
            />
        </div>
    );
}
