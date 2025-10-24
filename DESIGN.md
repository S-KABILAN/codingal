# AI Course Coach - Design Document

## Overview

The AI Course Coach implements a deterministic, heuristic-based recommender system that suggests the next learning activity for students based on their performance patterns, without relying on external LLMs or paid AI services.

## Recommender Features

### Core Features Considered

1. **time_since_last_activity** (days)

   - Measures how long it's been since the student last attempted this lesson
   - Higher values indicate the lesson should be prioritized for review
   - Range: 0 to ∞ (capped at 30 days for scoring)

2. **progress_gap**

   - Binary measure: 1.0 if lesson never attempted, 0.0 if completed
   - Encourages working through courses sequentially
   - Helps ensure foundational concepts are mastered before advanced topics

3. **avg_correctness_7d** and **avg_correctness_30d**

   - Rolling averages of correctness scores over recent periods
   - Recent performance (7d) weighted more heavily than longer-term (30d)
   - Indicates current skill level and recent improvement trends

4. **tag_mastery_gap**

   - Simplified measure of concept mastery based on tags
   - Currently uses a fixed value (0.5 for attempted lessons, 1.0 for unattempted)
   - Future enhancement: actual tag-based mastery calculation

5. **hints_rate**

   - Average number of hints used per attempt
   - Higher hint usage indicates difficulty with the concept
   - Range: 0 to ∞ (normalized in scoring)

6. **difficulty_drift**

   - Difference between course difficulty and student performance
   - Positive values: course too difficult for current skill level
   - Negative values: course too easy (potential for advancement)
   - Calculated as: course_difficulty - avg_correctness_30d

7. **attempts_to_completion_ratio**
   - Ratio of attempts made to expected completion (based on order_index)
   - Helps identify lessons that require more practice

## Scoring Algorithm

### Feature Normalization

Each feature is normalized to a 0-1 scale before scoring:

```python
# Time since activity (capped at 30 days)
normalized_time = min(time_since_last_activity / 30, 1)

# Progress gap (already 0-1)
# Correctness scores (already 0-1)
# Difficulty drift (clamped to 0-1 range)
normalized_drift = max(0, min(1, difficulty_drift))
```

### Weighted Scoring

Final score combines normalized features with equal weights:

```python
score = (
    0.2 * normalized_time +
    0.2 * progress_gap +
    0.2 * tag_mastery_gap +
    0.2 * (1 - avg_correctness_7d) +  # Inverse: lower correctness = higher priority
    0.2 * normalized_drift
)
```

**Weight Distribution:**

- 20% - Time since last activity (recency)
- 20% - Progress completion gap (sequential learning)
- 20% - Tag mastery gap (concept gaps)
- 20% - Recent performance inverse (areas needing improvement)
- 20% - Difficulty alignment (skill-appropriate challenges)

### Confidence Mapping

Confidence is calculated as the inverse of the normalized score, with added deterministic noise:

```python
base_confidence = max(0, min(1, 1 - score))
# Add small deterministic variation based on student_id
random.seed(student_id)
noise = random.uniform(-0.05, 0.05)
confidence = max(0, min(1, base_confidence + noise))
```

**Confidence Interpretation:**

- 0.9-1.0: Very high confidence (urgent review needed)
- 0.7-0.9: High confidence (good recommendation)
- 0.5-0.7: Moderate confidence (reasonable suggestion)
- 0.3-0.5: Low confidence (marginal case)
- 0.0-0.3: Very low confidence (questionable recommendation)

## Tie-Breakers

When multiple lessons have identical scores, deterministic tie-breaking ensures consistent results:

1. **Lesson ID ordering**: Lower lesson IDs are preferred
2. **Course priority**: Lessons from courses with lower difficulty are prioritized
3. **Alphabetical ordering**: As final fallback, sort by lesson title

```python
recommendations.sort(key=lambda x: (
    -x["confidence"],  # Descending confidence (higher first)
    x["lesson_id"],    # Ascending lesson ID
    x["course_difficulty"],  # Ascending difficulty
    x["lesson_title"]   # Ascending title
))
```

## Alternatives Generation

The system provides up to 2 alternative recommendations:

1. **Selection**: Next highest confidence recommendations after primary
2. **Deduplication**: Ensures alternatives are different lessons
3. **Reasoning**: Each alternative includes the same feature set as primary

## Limitations

### Current Constraints

1. **Simplified Tag Mastery**

   - Uses fixed values instead of actual tag-based analysis
   - Doesn't consider relationships between concepts

2. **Limited Historical Context**

   - Only considers 7d/30d rolling averages
   - Doesn't analyze longer-term learning trajectories

3. **Sequential Assumption**

   - Assumes linear progression through course lessons
   - May not suit courses with non-linear dependencies

4. **Equal Feature Weights**

   - All features weighted equally (20% each)
   - May not reflect actual learning psychology optimally

5. **Static Course Structure**
   - Doesn't adapt course difficulty based on student performance
   - Fixed lesson ordering regardless of individual needs

### Future Enhancements

1. **Dynamic Weighting**

   - Learn optimal feature weights from student outcomes
   - Personalized weighting based on learning style

2. **Advanced Tag Analysis**

   - Graph-based concept relationship modeling
   - Prerequisite chain analysis

3. **Adaptive Sequencing**

   - Reorder lessons based on student performance
   - Unlock advanced content when prerequisites mastered

4. **Long-term Pattern Recognition**

   - Seasonal learning patterns (weekends, exam periods)
   - Fatigue and motivation modeling

5. **Multi-modal Recommendations**
   - Suggest review sessions, practice problems, or breaks
   - Consider time of day and session length preferences

## Determinism & Reproducibility

### Random Seed Strategy

```python
# Deterministic randomness based on student ID
random.seed(student.id)
```

This ensures:

- Same student always gets same recommendations for same data
- Consistent behavior across application restarts
- Testable and predictable system behavior

### Data Consistency

- All datetime operations use timezone-aware comparisons
- Floating point precision handled consistently
- Database queries ordered deterministically

## Performance Considerations

### Query Optimization

- Uses `select_related()` and `prefetch_related()` to avoid N+1 queries
- Database indexes on `(student, timestamp)` and `(course, order_index)`
- Efficient aggregation queries for performance metrics

### Caching Strategy

- Feature calculations cached per recommendation request
- No persistent caching (deterministic results ensure consistency)

## Testing Strategy

### Unit Tests

- Feature calculation accuracy
- Scoring algorithm correctness
- Confidence mapping validation
- Tie-breaker behavior

### Integration Tests

- End-to-end recommendation flow
- Determinism across multiple requests
- Performance with large datasets

### Edge Cases

- New students with no attempts
- Students with incomplete progress
- Courses with varying difficulty distributions
- Time-based edge cases (very old vs very recent activity)
