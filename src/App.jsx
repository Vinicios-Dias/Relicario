import React, { useState } from 'react';

const ATTRIBUTES = [
  { key: 'agilidade', label: 'Agilidade', short: 'AGI', position: 'top' },
  { key: 'inteligencia', label: 'Inteligencia', short: 'INT', position: 'right' },
  { key: 'vigor', label: 'Vigor', short: 'VIG', position: 'bottomRight' },
  { key: 'poder', label: 'Poder', short: 'POD', position: 'bottomLeft' },
  { key: 'forca', label: 'Forca', short: 'FOR', position: 'left' },
];

const CHARACTERS = [
  { key: 'juno', name: 'Juno', src: '/characters/Juno.png', tone: 'gray' },
  { key: 'emily', name: 'Emily', src: '/characters/Emily.png', tone: 'yellow' },
  { key: 'caio', name: 'Caio', src: '/characters/Caio.png', tone: 'blue' },
  { key: 'ophelia', name: 'Ophelia', src: '/characters/Ophelia.png', tone: 'purple' },
];

const INITIAL_RESOURCES = [
  { key: 'hp', label: 'HP', value: 10, max: 10, tone: 'hp' },
  { key: 'esther', label: 'Esther', value: 8, max: 8, tone: 'esther' },
];

const SKILLS = [
  { key: 'acrobacia', label: 'Acrobacia', attribute: 'AGI' },
  { key: 'atletismo', label: 'Atletismo', attribute: 'FOR' },
  { key: 'furtividade', label: 'Furtividade', attribute: 'AGI' },
  { key: 'iniciativa', label: 'Iniciativa', attribute: 'AGI' },
  { key: 'luta', label: 'Luta', attribute: 'FOR' },
  { key: 'pontaria', label: 'Pontaria', attribute: 'AGI' },
  { key: 'reflexos', label: 'Reflexos', attribute: 'AGI' },
  { key: 'resistencia', label: 'Resistencia', attribute: 'VIG' },
  { key: 'fortitude', label: 'Fortitude', attribute: 'VIG' },
  { key: 'vontade', label: 'Vontade', attribute: 'POD' },
  { key: 'percepcao', label: 'Percepcao', attribute: 'INT' },
  { key: 'investigacao', label: 'Investigacao', attribute: 'INT' },
  { key: 'intuicao', label: 'Intuicao', attribute: 'INT' },
  { key: 'medicina', label: 'Medicina', attribute: 'INT' },
  { key: 'tecnologia', label: 'Tecnologia', attribute: 'INT' },
  { key: 'sobrevivencia', label: 'Sobrevivencia', attribute: 'VIG' },
  { key: 'enganacao', label: 'Enganacao', attribute: 'POD' },
  { key: 'intimidacao', label: 'Intimidacao', attribute: 'POD' },
  { key: 'persuasao', label: 'Persuasao', attribute: 'POD' },
  { key: 'ocultismo', label: 'Ocultismo', attribute: 'POD' },
  { key: 'religiao', label: 'Religiao', attribute: 'INT' },
  { key: 'lideranca', label: 'Lideranca', attribute: 'POD' },
];

const INITIAL_ATTRIBUTES = ATTRIBUTES.reduce((sheet, attribute) => {
  sheet[attribute.key] = 1;
  return sheet;
}, {});
const INITIAL_AVAILABLE_POINTS = 5;
const INITIAL_LEVEL = 0;
const INITIAL_SKILL_POINT_POOLS = [10, 0, 0, 0];
const SKILL_POINTS_PER_LEVEL = 5;
const SKILL_LEVEL_LIMIT = 4;
const SKILL_LEVEL_COSTS = [2, 1, 1, 1];
const SKILL_LEVEL_REWARD_MILESTONES = [
  { level: 2, points: [0, 1, 0, 0] },
  { level: 4, points: [0, 1, 1, 0] },
  { level: 6, points: [0, 1, 1, 1] },
];
const SKILL_EXCHANGES = [
  {
    key: 'first-to-second',
    fromIndex: 0,
    fromAmount: 5,
    fromLabel: 'Caixa 1',
    toIndex: 1,
    toAmount: 1,
    toLabel: 'Caixa 2',
  },
  {
    key: 'second-to-third',
    fromIndex: 1,
    fromAmount: 2,
    fromLabel: 'Caixa 2',
    toIndex: 2,
    toAmount: 1,
    toLabel: 'Caixa 3',
  },
  {
    key: 'third-to-fourth',
    fromIndex: 2,
    fromAmount: 2,
    fromLabel: 'Caixa 3',
    toIndex: 3,
    toAmount: 1,
    toLabel: 'Caixa 4',
  },
];

function getLevelSkillPointRewards(sheetLevel) {
  const rewards = Array(SKILL_LEVEL_LIMIT).fill(0);
  rewards[0] = sheetLevel * SKILL_POINTS_PER_LEVEL;

  SKILL_LEVEL_REWARD_MILESTONES.forEach((milestone) => {
    if (sheetLevel >= milestone.level) {
      milestone.points.forEach((points, index) => {
        rewards[index] += points;
      });
    }
  });

  return rewards;
}

function getSkillPointRequirements(currentLevel, nextLevel) {
  const requirements = Array(SKILL_LEVEL_LIMIT).fill(0);

  if (nextLevel <= currentLevel) {
    return requirements;
  }

  for (let levelIndex = currentLevel; levelIndex < nextLevel; levelIndex += 1) {
    requirements[levelIndex] += SKILL_LEVEL_COSTS[levelIndex] || 1;
  }

  return requirements;
}

function AttributeCircle({ attribute, value, onDecrease, onIncrease, canDecrease, canIncrease }) {
  return (
    <section
      className={`attribute-node attribute-node--${attribute.position}`}
      aria-label={attribute.label}
    >
      <div className="attribute-rune-ring" aria-hidden="true" />
      <div className="attribute-inner">
        <strong className="attribute-value">{value}</strong>
        <span className="attribute-label">{attribute.label}</span>
        <span className="attribute-short">{attribute.short}</span>
        <div className="circle-controls">
          <button
            type="button"
            onClick={onDecrease}
            aria-label={`Diminuir ${attribute.label}`}
            disabled={!canDecrease}
          >
            -
          </button>
          <button
            type="button"
            onClick={onIncrease}
            aria-label={`Aumentar ${attribute.label}`}
            disabled={!canIncrease}
          >
            +
          </button>
        </div>
      </div>
    </section>
  );
}

function SkillOption({ skill, level, pointPools, onSetLevel }) {
  const isSelected = level > 0;
  const isLocked = !isSelected && pointPools[0] < SKILL_LEVEL_COSTS[0];

  return (
    <div
      className={`skill-option${isSelected ? ' skill-option--selected' : ''}${
        isLocked ? ' skill-option--locked' : ''
      }`}
    >
      <div className="skill-level-dots" aria-label={`Nivel de ${skill.label}`}>
        {Array.from({ length: SKILL_LEVEL_LIMIT }, (_, index) => {
          const dotLevel = index + 1;
          const nextLevel = level === dotLevel ? dotLevel - 1 : dotLevel;
          const neededPoints = getSkillPointRequirements(level, nextLevel);
          const isDisabled = neededPoints.some(
            (points, poolIndex) => pointPools[poolIndex] < points,
          );

          return (
            <button
              key={dotLevel}
              type="button"
              className={
                dotLevel <= level
                  ? 'skill-level-dot skill-level-dot--filled'
                  : 'skill-level-dot'
              }
              onClick={() => onSetLevel(skill.key, nextLevel)}
              disabled={isDisabled}
              aria-label={`${skill.label} nivel ${dotLevel}`}
            />
          );
        })}
      </div>
      <span className="skill-name">{skill.label}</span>
      <span className="skill-attribute">{skill.attribute}</span>
    </div>
  );
}

function normalizeResourceValue(value) {
  return Math.max(0, Math.floor(Number(value) || 0));
}

function draftResourceValue(value) {
  return value === '' ? '' : normalizeResourceValue(value);
}

function resourceNumber(value) {
  return value === '' ? 0 : normalizeResourceValue(value);
}

function ResourceBar({ resource, onAdjust, onChangeValue, onChangeMax, onCommitValue, onCommitMax }) {
  const currentValue = resourceNumber(resource.value);
  const maxValue = resourceNumber(resource.max);
  const fillPercent =
    maxValue > 0
      ? `${Math.min(100, (currentValue / maxValue) * 100)}%`
      : `${currentValue > 0 ? 100 : 0}%`;
  const isOverflowing = currentValue > maxValue;

  return (
    <div
      className={`resource-bar resource-bar--${resource.tone}${
        isOverflowing ? ' resource-bar--overflow' : ''
      }`}
      style={{ '--resource-fill': fillPercent }}
    >
      <div className="resource-bar-header">
        <span>{resource.label}</span>
        <div className="resource-controls">
          <button
            type="button"
            onClick={() => onAdjust(resource.key, -1)}
            disabled={currentValue <= 0}
            aria-label={`Diminuir ${resource.label}`}
          >
            &lt;
          </button>
          <div className="resource-value-group">
            <input
              className="resource-value-input resource-value-input--current"
              type="number"
              min="0"
              value={resource.value}
              onChange={(event) => onChangeValue(resource.key, event.target.value)}
              onBlur={() => onCommitValue(resource.key)}
              aria-label={`Valor atual de ${resource.label}`}
            />
            <span className="resource-divider" aria-hidden="true">
              /
            </span>
            <input
              className="resource-value-input resource-value-input--max"
              type="number"
              min="0"
              value={resource.max}
              onChange={(event) => onChangeMax(resource.key, event.target.value)}
              onBlur={() => onCommitMax(resource.key)}
              aria-label={`Valor maximo de ${resource.label}`}
            />
          </div>
          <button
            type="button"
            onClick={() => onAdjust(resource.key, 1)}
            aria-label={`Aumentar ${resource.label}`}
          >
            &gt;
          </button>
        </div>
      </div>
      <div className="resource-track" aria-hidden="true">
        <span className="resource-fill" />
      </div>
    </div>
  );
}

function App() {
  const [attributes, setAttributes] = useState(INITIAL_ATTRIBUTES);
  const [resources, setResources] = useState(INITIAL_RESOURCES);
  const [availablePoints, setAvailablePoints] = useState(INITIAL_AVAILABLE_POINTS);
  const [level, setLevel] = useState(INITIAL_LEVEL);
  const [skillState, setSkillState] = useState({
    levels: {},
    pointPools: INITIAL_SKILL_POINT_POOLS,
  });
  const [isSkillExchangeOpen, setIsSkillExchangeOpen] = useState(false);
  const [chosenCharacterKey, setChosenCharacterKey] = useState(CHARACTERS[0].key);
  const [previewCharacterIndex, setPreviewCharacterIndex] = useState(0);
  const [isCharacterLocked, setIsCharacterLocked] = useState(false);

  const previewCharacter = CHARACTERS[previewCharacterIndex];
  const chosenCharacter = CHARACTERS.find(
    (character) => character.key === chosenCharacterKey,
  );
  const skillLevels = skillState.levels;
  const skillPointPools = skillState.pointPools;

  function changeAttribute(key, amount) {
    if (amount > 0 && availablePoints <= 0) {
      return;
    }

    if (amount < 0 && attributes[key] <= INITIAL_ATTRIBUTES[key]) {
      return;
    }

    setAttributes((current) => ({
      ...current,
      [key]: current[key] + amount,
    }));

    setAvailablePoints((current) => current - amount);
  }

  function resetAttributes() {
    const spentPoints = Object.entries(attributes).reduce(
      (total, [key, value]) => total + Math.max(0, value - INITIAL_ATTRIBUTES[key]),
      0,
    );

    setAttributes(INITIAL_ATTRIBUTES);
    setAvailablePoints((current) => current + spentPoints);
  }

  function updateAvailablePoints(event) {
    const nextValue = Math.max(0, Math.floor(Number(event.target.value) || 0));
    setAvailablePoints(nextValue);
  }

  function updateLevel(value) {
    const nextLevel = normalizeResourceValue(value);
    const currentLevelRewards = getLevelSkillPointRewards(level);
    const nextLevelRewards = getLevelSkillPointRewards(nextLevel);
    const rewardDifference = nextLevelRewards.map(
      (points, index) => points - currentLevelRewards[index],
    );

    if (nextLevel === level) {
      return;
    }

    setLevel(nextLevel);
    setSkillState((currentState) => ({
      ...currentState,
      pointPools: currentState.pointPools.map((points, index) =>
        Math.max(0, points + (rewardDifference[index] || 0)),
      ),
    }));
  }

  function setSkillLevel(key, nextLevel) {
    setSkillState((currentState) => {
      const currentLevel = currentState.levels[key] || 0;
      const safeLevel = Math.min(SKILL_LEVEL_LIMIT, Math.max(0, nextLevel));
      const nextPointPools = [...currentState.pointPools];

      if (safeLevel > currentLevel) {
        const neededPoints = getSkillPointRequirements(currentLevel, safeLevel);

        for (let poolIndex = 0; poolIndex < neededPoints.length; poolIndex += 1) {
          if (nextPointPools[poolIndex] < neededPoints[poolIndex]) {
            return currentState;
          }
        }

        neededPoints.forEach((points, poolIndex) => {
          nextPointPools[poolIndex] -= points;
        });
      }

      if (safeLevel < currentLevel) {
        for (let levelIndex = safeLevel; levelIndex < currentLevel; levelIndex += 1) {
          nextPointPools[levelIndex] += SKILL_LEVEL_COSTS[levelIndex] || 1;
        }
      }

      if (safeLevel === 0) {
        const { [key]: removedLevel, ...nextLevels } = currentState.levels;

        return {
          levels: nextLevels,
          pointPools: nextPointPools,
        };
      }

      return {
        levels: {
          ...currentState.levels,
          [key]: safeLevel,
        },
        pointPools: nextPointPools,
      };
    });
  }

  function updateSkillPointPool(index, value) {
    setSkillState((currentState) => ({
      ...currentState,
      pointPools: currentState.pointPools.map((points, pointIndex) =>
        pointIndex === index ? normalizeResourceValue(value) : points,
      ),
    }));
  }

  function exchangeSkillPoints(fromIndex, fromAmount, toIndex, toAmount) {
    setSkillState((currentState) => {
      if (currentState.pointPools[fromIndex] < fromAmount) {
        return currentState;
      }

      const nextPointPools = [...currentState.pointPools];
      nextPointPools[fromIndex] -= fromAmount;
      nextPointPools[toIndex] += toAmount;

      return {
        ...currentState,
        pointPools: nextPointPools,
      };
    });
  }

  function adjustResource(key, amount) {
    setResources((currentResources) =>
      currentResources.map((resource) => {
        if (resource.key !== key) {
          return resource;
        }

        return {
          ...resource,
          value: normalizeResourceValue(resourceNumber(resource.value) + amount),
        };
      }),
    );
  }

  function updateResourceValue(key, value) {
    setResources((currentResources) =>
      currentResources.map((resource) => {
        if (resource.key !== key) {
          return resource;
        }

        return {
          ...resource,
          value: draftResourceValue(value),
        };
      }),
    );
  }

  function updateResourceMax(key, value) {
    setResources((currentResources) =>
      currentResources.map((resource) => {
        if (resource.key !== key) {
          return resource;
        }

        return {
          ...resource,
          max: draftResourceValue(value),
        };
      }),
    );
  }

  function commitResourceValue(key) {
    setResources((currentResources) =>
      currentResources.map((resource) => {
        if (resource.key !== key) {
          return resource;
        }

        return {
          ...resource,
          value: normalizeResourceValue(resource.value),
        };
      }),
    );
  }

  function commitResourceMax(key) {
    setResources((currentResources) =>
      currentResources.map((resource) => {
        if (resource.key !== key) {
          return resource;
        }

        return {
          ...resource,
          max: normalizeResourceValue(resource.max),
        };
      }),
    );
  }

  function moveCharacter(direction) {
    if (isCharacterLocked) {
      return;
    }

    setPreviewCharacterIndex((currentIndex) => {
      const nextIndex = currentIndex + direction;

      if (nextIndex < 0) {
        return CHARACTERS.length - 1;
      }

      if (nextIndex >= CHARACTERS.length) {
        return 0;
      }

      return nextIndex;
    });
  }

  function chooseCharacter() {
    setChosenCharacterKey(previewCharacter.key);
    setIsCharacterLocked(true);
  }

  return (
    <main className="app-shell">
      <section className="sheet-panel">
        <header className="sheet-header">
          <div>
            <p>Ficha automatica</p>
            <h1>Relicario RPG</h1>
          </div>
          <div className="total-points" aria-label="Total de pontos distribuidos">
            <span>Pontos</span>
            <input
              className="total-points-input"
              type="number"
              min="0"
              value={availablePoints}
              onChange={updateAvailablePoints}
              aria-label="Pontos disponiveis"
            />
          </div>
        </header>

        <div className="character-line">
          <label>
            Nome
            <input type="text" placeholder="Nome do personagem" />
          </label>

          <section className="level-control" aria-label="Nivel do personagem">
            <span>Lvl</span>
            <div className="level-stepper">
              <button
                type="button"
                onClick={() => updateLevel(level - 1)}
                disabled={level <= 0}
                aria-label="Diminuir nivel"
              >
                -
              </button>
              <input
                className="level-input"
                type="number"
                min="0"
                value={level}
                onChange={(event) => updateLevel(event.target.value)}
                aria-label="Nivel do personagem"
              />
              <button type="button" onClick={() => updateLevel(level + 1)} aria-label="Subir nivel">
                +
              </button>
            </div>
          </section>

          <button type="button" className="reset-button" onClick={resetAttributes}>
            Resetar
          </button>
        </div>

        <div className="sheet-body">
          <div className="attribute-column">
            <div className="attribute-map" aria-label="Atributos do personagem">
              <img
                className="star-frame"
                src="/ui/attribute-star.avif"
                alt=""
                aria-hidden="true"
              />

              <div className="center-sigil" aria-hidden="true">
                <span>Personagem</span>
              </div>

              {ATTRIBUTES.map((attribute) => (
                <AttributeCircle
                  key={attribute.key}
                  attribute={attribute}
                  value={attributes[attribute.key]}
                  onDecrease={() => changeAttribute(attribute.key, -1)}
                  onIncrease={() => changeAttribute(attribute.key, 1)}
                  canDecrease={attributes[attribute.key] > INITIAL_ATTRIBUTES[attribute.key]}
                  canIncrease={availablePoints > 0}
                />
              ))}
            </div>

            <section className="resource-bars" aria-label="Barras de recursos">
              {resources.map((resource) => (
                <ResourceBar
                  key={resource.key}
                  resource={resource}
                  onAdjust={adjustResource}
                  onChangeValue={updateResourceValue}
                  onChangeMax={updateResourceMax}
                  onCommitValue={commitResourceValue}
                  onCommitMax={commitResourceMax}
                />
              ))}
            </section>
          </div>

          <div className="character-column">
            <section className="character-selector" aria-labelledby="character-selector-title">
              <div className="character-preview">
                <img src={previewCharacter.src} alt={previewCharacter.name} />
              </div>

              <div className="character-picker">
                <div>
                  <p>Personagem</p>
                  <h2
                    id="character-selector-title"
                    className={`character-name character-name--${
                      isCharacterLocked ? chosenCharacter.tone : previewCharacter.tone
                    }`}
                  >
                    {previewCharacter.name}
                  </h2>
                </div>

                <div
                  className={
                    isCharacterLocked
                      ? 'character-carousel character-carousel--locked'
                      : 'character-carousel'
                  }
                  aria-label="Selecionar personagem"
                >
                  <button
                    type="button"
                    className="character-arrow"
                    onClick={() => moveCharacter(-1)}
                    aria-label="Personagem anterior"
                    disabled={isCharacterLocked}
                  >
                    &lt;
                  </button>

                  <button
                    type="button"
                    className="character-arrow"
                    onClick={() => moveCharacter(1)}
                    aria-label="Proximo personagem"
                    disabled={isCharacterLocked}
                  >
                    &gt;
                  </button>
                </div>

                <button
                  type="button"
                  className="choose-character"
                  onClick={chooseCharacter}
                  disabled={isCharacterLocked}
                >
                  {isCharacterLocked ? 'Escolhido' : 'Escolher'}
                </button>
              </div>
            </section>

            <section className="skills-panel" aria-labelledby="skills-title">
              <div className="skills-panel-header">
                <div>
                  <p>Treinamento</p>
                  <h2 id="skills-title">Pericias</h2>
                </div>
                <div className="skill-actions">
                  <div className="skill-point-board" aria-label="Pontos de pericia">
                    {skillPointPools.map((points, index) => (
                      <label
                        key={`skill-pool-${index + 1}`}
                        className={
                          index === 0
                            ? 'skill-point-pill skill-point-pill--main'
                            : 'skill-point-pill'
                        }
                      >
                        <input
                          type="number"
                          min="0"
                          value={points}
                          onChange={(event) => updateSkillPointPool(index, event.target.value)}
                          aria-label={`Pontos do nivel ${index + 1}`}
                        />
                        {index === 0 && <span>pontos</span>}
                      </label>
                    ))}
                  </div>
                  <button
                    type="button"
                    className={`skill-exchange-toggle${
                      isSkillExchangeOpen ? ' skill-exchange-toggle--active' : ''
                    }`}
                    onClick={() => setIsSkillExchangeOpen((isOpen) => !isOpen)}
                    aria-expanded={isSkillExchangeOpen}
                    aria-controls="skill-exchange-panel"
                  >
                    Troca equivalente
                  </button>
                </div>
              </div>

              {isSkillExchangeOpen && (
                <div className="skill-exchange-panel" id="skill-exchange-panel">
                  {SKILL_EXCHANGES.map((exchange) => (
                    <div className="skill-exchange-row" key={exchange.key}>
                      <div
                        className="skill-exchange-rate"
                        aria-label={`Gasta ${exchange.fromAmount} pontos da ${
                          exchange.fromLabel
                        } e recebe ${exchange.toAmount} ponto da ${exchange.toLabel}`}
                      >
                        <span className="exchange-side">
                          <span className="exchange-mini-label">Gasta</span>
                          <span className="exchange-chip">{exchange.fromAmount}</span>
                          <span className="exchange-box-label">{exchange.fromLabel}</span>
                        </span>
                        <strong className="exchange-divider">por</strong>
                        <span className="exchange-side exchange-side--gain">
                          <span className="exchange-mini-label">Recebe</span>
                          <span className="exchange-chip exchange-chip--second">
                            {exchange.toAmount}
                          </span>
                          <span className="exchange-box-label">{exchange.toLabel}</span>
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          exchangeSkillPoints(
                            exchange.fromIndex,
                            exchange.fromAmount,
                            exchange.toIndex,
                            exchange.toAmount,
                          )
                        }
                        disabled={skillPointPools[exchange.fromIndex] < exchange.fromAmount}
                      >
                        Trocar
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="skills-grid">
                {SKILLS.map((skill) => (
                  <SkillOption
                    key={skill.key}
                    skill={skill}
                    level={skillLevels[skill.key] || 0}
                    pointPools={skillPointPools}
                    onSetLevel={setSkillLevel}
                  />
                ))}
              </div>
            </section>
          </div>
        </div>
      </section>
    </main>
  );
}

export default App;
