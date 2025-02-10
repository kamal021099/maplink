// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
class WeightedGraph {
  constructor() {
    this.adjacencyList = {};
  }

  addVertex(vertex) {
    if (!this.adjacencyList[vertex]) {
      this.adjacencyList[vertex] = [];
    }
  }

  addEdge(vertex1, vertex2, weight) {
    this.adjacencyList[vertex1].push({ node: vertex2, weight });
    this.adjacencyList[vertex2].push({ node: vertex1, weight });
  }

  removeEdge(vertex1, vertex2) {
    this.adjacencyList[vertex1] = this.adjacencyList[vertex1].filter(
      (edge) => edge.node !== vertex2
    );
    this.adjacencyList[vertex2] = this.adjacencyList[vertex2].filter(
      (edge) => edge.node !== vertex1
    );
  }

  removeVertex(vertex) {
    const edges = this.adjacencyList[vertex];
    for (const edge of edges) {
      this.removeEdge(vertex, edge.node);
    }
    delete this.adjacencyList[vertex];
  }

  dijkstra(startVertex, endVertex) {
    const distances = {};
    const previous = {};
    const queue = new PriorityQueue();

    // Initialize distances and previous nodes
    for (const vertex in this.adjacencyList) {
      distances[vertex] = Infinity;
      previous[vertex] = null;
    }
    distances[startVertex] = 0;

    // Enqueue the start vertex
    queue.enqueue(startVertex, 0);

    while (!queue.isEmpty()) {
      const { node, priority } = queue.dequeue();

      if (node === endVertex) {
        const path = [];
        let current = endVertex;
        while (current !== null) {
          path.unshift(current);
          current = previous[current];
        }
        return path;
      }

      if (priority > distances[node]) continue;

      for (const neighbor of this.adjacencyList[node]) {
        const altDistance = distances[node] + neighbor.weight;
        if (altDistance < distances[neighbor.node]) {
          distances[neighbor.node] = altDistance;
          previous[neighbor.node] = node;
          queue.enqueue(neighbor.node, altDistance);
        }
      }
    }

    return null; // No path found
  }
}

class PriorityQueue {
  constructor() {
    this.queue = [];
  }

  enqueue(node, priority) {
    this.queue.push({ node, priority });
    this.queue.sort((a, b) => a.priority - b.priority);
  }

  dequeue() {
    return this.queue.shift();
  }

  isEmpty() {
    return this.queue.length === 0;
  }
}

export const makeGraph = (
  vertices: { [x: string]: { y: number } },
  edges: string
) => {
  //
  const edgesArr = edges.split(" ");
  const edgesArr2 = [];
  for (let k = 0; k < edgesArr.length; k += 2) {
    const obj: { vertex1: string; vertex2: string; weight: number } = {
      vertex1: "",
      vertex2: "",
      weight: 0,
    };
    const vertex1 = `V${edgesArr[k]}`;
    const vertex2 = `V${edgesArr[k + 1]}`;
    const x = vertices[vertex1].x - vertices[vertex2].x;
    const y = vertices[vertex1].y - vertices[vertex2].y;
    const weight = Math.sqrt(x * x + y * y);

    obj.vertex1 = `V${edgesArr[k]}`;
    obj.vertex2 = `V${edgesArr[k + 1]}`;
    obj.weight = weight;

    edgesArr2.push(obj);
  }

  //
  const graph = new WeightedGraph();

  Object.keys(vertices).forEach(function (key) {
    graph.addVertex(key);
  });

  edgesArr2.forEach((edge) => {
    graph.addEdge(edge.vertex1, edge.vertex2, edge.weight);
  });

  return graph;
};
