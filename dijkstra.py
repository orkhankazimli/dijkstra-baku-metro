# AI-assisted reference implementation. Review and explain each line before presentation.
from heapq import heappop, heappush
from itertools import count
from math import inf, isfinite

METRO = {
    'İçərişəhər': [('Sahil', 3)],
    'Sahil': [('İçərişəhər', 3), ('28 May', 4)],
    '28 May': [('Sahil', 4), ('Gənclik', 3), ('Nizami Gəncəvi', 4)],
    'Gənclik': [('28 May', 3), ('Nəriman Nərimanov', 4)],
    'Nəriman Nərimanov': [('Gənclik', 4), ('Ulduz', 3), ('Bakmil', 5)],
    'Ulduz': [('Nəriman Nərimanov', 3), ('Koroğlu', 5)],
    'Koroğlu': [('Ulduz', 5), ('Qara Qarayev', 3)],
    'Qara Qarayev': [('Koroğlu', 3)],
    'Nizami Gəncəvi': [('28 May', 4)],
    'Bakmil': [('Nəriman Nərimanov', 5)],
}


def shortest_path(graph, start, end):
    """Return (distance, path), or (infinity, []) if end is unreachable."""
    distances = dict.fromkeys(graph, inf)
    if start not in distances or end not in distances:
        raise ValueError("Start and end must be vertices in the graph.")

    # Validate all edges before allowing an early exit at the destination.
    for neighbors in graph.values():
        for neighbor, weight in neighbors:
            if neighbor not in distances or not isfinite(weight) or weight < 0:
                raise ValueError("Edges need known endpoints and finite nonnegative weights.")

    distances[start] = 0
    predecessors = {}
    # An insertion counter breaks ties without comparing vertex labels.
    order = count()
    queue = [(0, next(order), start)]

    while queue:
        distance, _, station = heappop(queue)
        if distance != distances[station]:
            continue  # A better entry superseded this one.
        if station == end:
            path = [station]
            while path[-1] != start:
                path.append(predecessors[path[-1]])
            return distance, path[::-1]

        for neighbor, weight in graph[station]:
            candidate = distance + weight
            if candidate < distances[neighbor]:
                distances[neighbor] = candidate
                predecessors[neighbor] = station
                heappush(queue, (candidate, next(order), neighbor))

    return inf, []


if __name__ == "__main__":
    minutes, route = shortest_path(METRO, "İçərişəhər", "Qara Qarayev")
    print("Route:", " → ".join(route))
    print(f"Total: {minutes} minutes")
