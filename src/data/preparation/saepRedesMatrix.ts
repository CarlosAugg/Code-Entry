import type { PreparationCourse } from "../../types/preparation";

/**
 * Matriz Mestra Curricular SAEP — Técnico em Redes de Computadores.
 * Gerada fielmente a partir do documento curricular mestre com 26 blocos, 5 partes,
 * tabela completa de portas (9.3) e 11 competências temáticas do SIAC.
 */
export const SAEP_REDES_COURSE: PreparationCourse = {
  "id": "redes",
  "examId": "saep",
  "title": "Técnico em Redes de Computadores",
  "shortTitle": "SAEP · Redes de Computadores",
  "description": "Matriz mestra completa com os 26 blocos de estudo, assuntos, subtópicos e correspondência temática com as competências do SIAC para preparação no SAEP.",
  "status": "active",
  "accentColor": "#06B6D4",
  "accentSecondary": "#22D3EE",
  "accentSoft": "rgba(6, 182, 212, 0.14)",
  "accentBorder": "rgba(6, 182, 212, 0.44)",
  "matrixVersion": "1.0.0",
  "siacDisclaimer": "A correspondência entre blocos e competências do SIAC é temática e estruturada para estudo, não constituindo associação oficial publicada pelo SIAC.",
  "coverageDisclaimer": "Os 26 blocos representam cobertura curricular ampla, não previsão oficial de cobrança. Tópicos avançados (como BGP, VXLAN e PKI) entram como margem de aprofundamento técnico.",
  "parts": [
    {
      "id": "part-1",
      "code": "PARTE I",
      "title": "Fundamentos de redes e comunicação de dados",
      "blockIds": [
        "saep-redes-b01",
        "saep-redes-b02",
        "saep-redes-b03",
        "saep-redes-b04",
        "saep-redes-b05",
        "saep-redes-b06",
        "saep-redes-b07",
        "saep-redes-b08",
        "saep-redes-b09"
      ]
    },
    {
      "id": "part-2",
      "code": "PARTE II",
      "title": "Servidores e sistemas operacionais",
      "blockIds": [
        "saep-redes-b10",
        "saep-redes-b11",
        "saep-redes-b12",
        "saep-redes-b13",
        "saep-redes-b14"
      ]
    },
    {
      "id": "part-3",
      "code": "PARTE III",
      "title": "Infraestrutura física e conectividade",
      "blockIds": [
        "saep-redes-b15",
        "saep-redes-b16"
      ]
    },
    {
      "id": "part-4",
      "code": "PARTE IV",
      "title": "Segurança, operação e gerenciamento",
      "blockIds": [
        "saep-redes-b17",
        "saep-redes-b18",
        "saep-redes-b19",
        "saep-redes-b20",
        "saep-redes-b21"
      ]
    },
    {
      "id": "part-5",
      "code": "PARTE V",
      "title": "Complementação técnica",
      "blockIds": [
        "saep-redes-b22",
        "saep-redes-b23",
        "saep-redes-b24",
        "saep-redes-b25",
        "saep-redes-b26"
      ]
    }
  ],
  "blocks": [
    {
      "id": "saep-redes-b01",
      "number": 1,
      "code": "01",
      "title": "Fundamentos de redes de computadores",
      "partId": "part-1",
      "partTitle": "PARTE I — Fundamentos de redes e comunicação de dados",
      "siacCompetencyIds": [
        "siac-instalacao-de-redes-de-computadores"
      ],
      "subjects": [
        {
          "id": "saep-redes-s1-1",
          "code": "1.1",
          "title": "Conceitos fundamentais",
          "subtopics": [
            {
              "id": "saep-redes-s1-1-t01",
              "label": "Definição e finalidade das redes de computadores"
            },
            {
              "id": "saep-redes-s1-1-t02",
              "label": "Compartilhamento de recursos e informações"
            },
            {
              "id": "saep-redes-s1-1-t03",
              "label": "Redes de dados e comunicação"
            },
            {
              "id": "saep-redes-s1-1-t04",
              "label": "Cliente-servidor"
            },
            {
              "id": "saep-redes-s1-1-t05",
              "label": "Peer-to-peer (P2P)"
            },
            {
              "id": "saep-redes-s1-1-t06",
              "label": "Redes centralizadas e distribuídas"
            },
            {
              "id": "saep-redes-s1-1-t07",
              "label": "Intranet, extranet e Internet"
            }
          ]
        },
        {
          "id": "saep-redes-s1-2",
          "code": "1.2",
          "title": "Classificação das redes",
          "subtopics": [
            {
              "id": "saep-redes-s1-2-t01",
              "label": "PAN, LAN, WLAN, CAN, MAN, WAN e SAN"
            },
            {
              "id": "saep-redes-s1-2-t02",
              "label": "Redes SOHO e redes corporativas"
            },
            {
              "id": "saep-redes-s1-2-t03",
              "label": "Redes cabeadas e sem fio"
            },
            {
              "id": "saep-redes-s1-2-t04",
              "label": "Redes públicas e privadas"
            },
            {
              "id": "saep-redes-s1-2-t05",
              "label": "Redes locais e geograficamente distribuídas"
            }
          ]
        },
        {
          "id": "saep-redes-s1-3",
          "code": "1.3",
          "title": "Topologias",
          "subtopics": [
            {
              "id": "saep-redes-s1-3-t01",
              "label": "Barramento"
            },
            {
              "id": "saep-redes-s1-3-t02",
              "label": "Estrela"
            },
            {
              "id": "saep-redes-s1-3-t03",
              "label": "Anel"
            },
            {
              "id": "saep-redes-s1-3-t04",
              "label": "Malha"
            },
            {
              "id": "saep-redes-s1-3-t05",
              "label": "Árvore"
            },
            {
              "id": "saep-redes-s1-3-t06",
              "label": "Híbrida"
            },
            {
              "id": "saep-redes-s1-3-t07",
              "label": "Topologias físicas e lógicas"
            },
            {
              "id": "saep-redes-s1-3-t08",
              "label": "Vantagens, desvantagens e aplicações"
            }
          ]
        },
        {
          "id": "saep-redes-s1-4",
          "code": "1.4",
          "title": "Características de transmissão",
          "subtopics": [
            {
              "id": "saep-redes-s1-4-t01",
              "label": "Largura de banda (Bandwidth)"
            },
            {
              "id": "saep-redes-s1-4-t02",
              "label": "Throughput"
            },
            {
              "id": "saep-redes-s1-4-t03",
              "label": "Goodput"
            },
            {
              "id": "saep-redes-s1-4-t04",
              "label": "Latência"
            },
            {
              "id": "saep-redes-s1-4-t05",
              "label": "Jitter"
            },
            {
              "id": "saep-redes-s1-4-t06",
              "label": "Perda de pacotes"
            },
            {
              "id": "saep-redes-s1-4-t07",
              "label": "Disponibilidade"
            },
            {
              "id": "saep-redes-s1-4-t08",
              "label": "Confiabilidade"
            },
            {
              "id": "saep-redes-s1-4-t09",
              "label": "QoS e desempenho"
            }
          ]
        },
        {
          "id": "saep-redes-s1-5",
          "code": "1.5",
          "title": "Comunicação e transmissão",
          "subtopics": [
            {
              "id": "saep-redes-s1-5-t01",
              "label": "Simplex, half-duplex e full-duplex"
            },
            {
              "id": "saep-redes-s1-5-t02",
              "label": "Unicast, broadcast, multicast e anycast"
            },
            {
              "id": "saep-redes-s1-5-t03",
              "label": "Comunicação síncrona e assíncrona"
            },
            {
              "id": "saep-redes-s1-5-t04",
              "label": "Comutação de circuitos e pacotes"
            },
            {
              "id": "saep-redes-s1-5-t05",
              "label": "Modos de transmissão e meios de comunicação"
            }
          ]
        },
        {
          "id": "saep-redes-s1-6",
          "code": "1.6",
          "title": "Equipamentos de rede",
          "subtopics": [
            {
              "id": "saep-redes-s1-6-t01",
              "label": "Hub"
            },
            {
              "id": "saep-redes-s1-6-t02",
              "label": "Switch"
            },
            {
              "id": "saep-redes-s1-6-t03",
              "label": "Roteador"
            },
            {
              "id": "saep-redes-s1-6-t04",
              "label": "Bridge"
            },
            {
              "id": "saep-redes-s1-6-t05",
              "label": "Repetidor"
            },
            {
              "id": "saep-redes-s1-6-t06",
              "label": "Access Point"
            },
            {
              "id": "saep-redes-s1-6-t07",
              "label": "Modem"
            },
            {
              "id": "saep-redes-s1-6-t08",
              "label": "Gateway"
            },
            {
              "id": "saep-redes-s1-6-t09",
              "label": "Firewall"
            },
            {
              "id": "saep-redes-s1-6-t10",
              "label": "Controladora wireless"
            },
            {
              "id": "saep-redes-s1-6-t11",
              "label": "ONT e ONU"
            },
            {
              "id": "saep-redes-s1-6-t12",
              "label": "Patch panel"
            }
          ]
        }
      ],
      "relatedTrackIds": [
        "networks"
      ],
      "hasLabSupport": true
    },
    {
      "id": "saep-redes-b02",
      "number": 2,
      "code": "02",
      "title": "Modelo OSI, TCP/IP, PDUs e encapsulamento",
      "partId": "part-1",
      "partTitle": "PARTE I — Fundamentos de redes e comunicação de dados",
      "siacCompetencyIds": [
        "siac-instalacao-de-redes-de-computadores"
      ],
      "subjects": [
        {
          "id": "saep-redes-s2-1",
          "code": "2.1",
          "title": "Modelo OSI",
          "subtopics": [
            {
              "id": "saep-redes-s2-1-t01",
              "label": "Camada 1: Física"
            },
            {
              "id": "saep-redes-s2-1-t02",
              "label": "Camada 2: Enlace de dados"
            },
            {
              "id": "saep-redes-s2-1-t03",
              "label": "Camada 3: Rede"
            },
            {
              "id": "saep-redes-s2-1-t04",
              "label": "Camada 4: Transporte"
            },
            {
              "id": "saep-redes-s2-1-t05",
              "label": "Camada 5: Sessão"
            },
            {
              "id": "saep-redes-s2-1-t06",
              "label": "Camada 6: Apresentação"
            },
            {
              "id": "saep-redes-s2-1-t07",
              "label": "Camada 7: Aplicação"
            },
            {
              "id": "saep-redes-s2-1-t08",
              "label": "Funções e responsabilidades de cada camada"
            },
            {
              "id": "saep-redes-s2-1-t09",
              "label": "Comunicação entre camadas"
            },
            {
              "id": "saep-redes-s2-1-t10",
              "label": "Encapsulamento e desencapsulamento"
            }
          ]
        },
        {
          "id": "saep-redes-s2-2",
          "code": "2.2",
          "title": "Modelo TCP/IP",
          "subtopics": [
            {
              "id": "saep-redes-s2-2-t01",
              "label": "Camada de acesso à rede"
            },
            {
              "id": "saep-redes-s2-2-t02",
              "label": "Camada de Internet"
            },
            {
              "id": "saep-redes-s2-2-t03",
              "label": "Camada de transporte"
            },
            {
              "id": "saep-redes-s2-2-t04",
              "label": "Camada de aplicação"
            },
            {
              "id": "saep-redes-s2-2-t05",
              "label": "Relação entre OSI e TCP/IP"
            },
            {
              "id": "saep-redes-s2-2-t06",
              "label": "Protocolos associados às camadas"
            }
          ]
        },
        {
          "id": "saep-redes-s2-3",
          "code": "2.3",
          "title": "PDUs",
          "subtopics": [
            {
              "id": "saep-redes-s2-3-t01",
              "label": "Bits"
            },
            {
              "id": "saep-redes-s2-3-t02",
              "label": "Quadros (Frames)"
            },
            {
              "id": "saep-redes-s2-3-t03",
              "label": "Pacotes"
            },
            {
              "id": "saep-redes-s2-3-t04",
              "label": "Segmentos TCP"
            },
            {
              "id": "saep-redes-s2-3-t05",
              "label": "Datagramas UDP"
            },
            {
              "id": "saep-redes-s2-3-t06",
              "label": "Dados de aplicação"
            },
            {
              "id": "saep-redes-s2-3-t07",
              "label": "Relação entre PDU e camada OSI"
            }
          ]
        },
        {
          "id": "saep-redes-s2-4",
          "code": "2.4",
          "title": "Encapsulamento",
          "subtopics": [
            {
              "id": "saep-redes-s2-4-t01",
              "label": "Cabeçalhos e trailers"
            },
            {
              "id": "saep-redes-s2-4-t02",
              "label": "Endereços MAC"
            },
            {
              "id": "saep-redes-s2-4-t03",
              "label": "Endereços IP"
            },
            {
              "id": "saep-redes-s2-4-t04",
              "label": "Portas de origem e destino"
            },
            {
              "id": "saep-redes-s2-4-t05",
              "label": "Dados de aplicação"
            },
            {
              "id": "saep-redes-s2-4-t06",
              "label": "Processo de transmissão e recepção"
            },
            {
              "id": "saep-redes-s2-4-t07",
              "label": "Alteração dos endereços MAC durante o roteamento"
            },
            {
              "id": "saep-redes-s2-4-t08",
              "label": "Preservação dos endereços IP de origem e destino em condições normais de roteamento"
            }
          ]
        },
        {
          "id": "saep-redes-s2-5",
          "code": "2.5",
          "title": "Dispositivos e camadas",
          "subtopics": [
            {
              "id": "saep-redes-s2-5-t01",
              "label": "Repetidores e hubs na camada física"
            },
            {
              "id": "saep-redes-s2-5-t02",
              "label": "Switches na camada de enlace"
            },
            {
              "id": "saep-redes-s2-5-t03",
              "label": "Roteadores na camada de rede"
            },
            {
              "id": "saep-redes-s2-5-t04",
              "label": "Firewalls e equipamentos multicamada"
            },
            {
              "id": "saep-redes-s2-5-t05",
              "label": "Domínios de colisão e broadcast"
            }
          ]
        }
      ],
      "relatedTrackIds": [
        "networks"
      ],
      "hasLabSupport": true
    },
    {
      "id": "saep-redes-b03",
      "number": 3,
      "code": "03",
      "title": "Ethernet e camada de enlace",
      "partId": "part-1",
      "partTitle": "PARTE I — Fundamentos de redes e comunicação de dados",
      "siacCompetencyIds": [
        "siac-instalacao-de-redes-de-computadores"
      ],
      "subjects": [
        {
          "id": "saep-redes-s3-1",
          "code": "3.1",
          "title": "Ethernet",
          "subtopics": [
            {
              "id": "saep-redes-s3-1-t01",
              "label": "Conceito e funcionamento"
            },
            {
              "id": "saep-redes-s3-1-t02",
              "label": "Padrão IEEE 802.3"
            },
            {
              "id": "saep-redes-s3-1-t03",
              "label": "Ethernet half-duplex e full-duplex"
            },
            {
              "id": "saep-redes-s3-1-t04",
              "label": "Fast Ethernet"
            },
            {
              "id": "saep-redes-s3-1-t05",
              "label": "Gigabit Ethernet"
            },
            {
              "id": "saep-redes-s3-1-t06",
              "label": "10 Gigabit Ethernet e padrões superiores"
            },
            {
              "id": "saep-redes-s3-1-t07",
              "label": "Velocidades e meios físicos"
            }
          ]
        },
        {
          "id": "saep-redes-s3-2",
          "code": "3.2",
          "title": "Endereçamento MAC",
          "subtopics": [
            {
              "id": "saep-redes-s3-2-t01",
              "label": "Estrutura de 48 bits"
            },
            {
              "id": "saep-redes-s3-2-t02",
              "label": "Representação hexadecimal"
            },
            {
              "id": "saep-redes-s3-2-t03",
              "label": "OUI e identificação do fabricante"
            },
            {
              "id": "saep-redes-s3-2-t04",
              "label": "Unicast, multicast e broadcast MAC"
            },
            {
              "id": "saep-redes-s3-2-t05",
              "label": "MAC address table"
            },
            {
              "id": "saep-redes-s3-2-t06",
              "label": "Aprendizagem e envelhecimento de endereços"
            }
          ]
        },
        {
          "id": "saep-redes-s3-3",
          "code": "3.3",
          "title": "Quadros Ethernet",
          "subtopics": [
            {
              "id": "saep-redes-s3-3-t01",
              "label": "Preâmbulo"
            },
            {
              "id": "saep-redes-s3-3-t02",
              "label": "SFD"
            },
            {
              "id": "saep-redes-s3-3-t03",
              "label": "Endereço MAC de destino"
            },
            {
              "id": "saep-redes-s3-3-t04",
              "label": "Endereço MAC de origem"
            },
            {
              "id": "saep-redes-s3-3-t05",
              "label": "EtherType/Length"
            },
            {
              "id": "saep-redes-s3-3-t06",
              "label": "Dados"
            },
            {
              "id": "saep-redes-s3-3-t07",
              "label": "FCS"
            },
            {
              "id": "saep-redes-s3-3-t08",
              "label": "MTU"
            },
            {
              "id": "saep-redes-s3-3-t09",
              "label": "Detecção de erros"
            }
          ]
        },
        {
          "id": "saep-redes-s3-4",
          "code": "3.4",
          "title": "Funcionamento dos switches",
          "subtopics": [
            {
              "id": "saep-redes-s3-4-t01",
              "label": "Aprendizagem de endereços MAC"
            },
            {
              "id": "saep-redes-s3-4-t02",
              "label": "Encaminhamento e flooding"
            },
            {
              "id": "saep-redes-s3-4-t03",
              "label": "Filtragem"
            },
            {
              "id": "saep-redes-s3-4-t04",
              "label": "Store-and-forward"
            },
            {
              "id": "saep-redes-s3-4-t05",
              "label": "Cut-through"
            },
            {
              "id": "saep-redes-s3-4-t06",
              "label": "Fragment-free"
            },
            {
              "id": "saep-redes-s3-4-t07",
              "label": "Colisões e domínios de broadcast"
            }
          ]
        },
        {
          "id": "saep-redes-s3-5",
          "code": "3.5",
          "title": "Protocolos e mecanismos",
          "subtopics": [
            {
              "id": "saep-redes-s3-5-t01",
              "label": "ARP"
            },
            {
              "id": "saep-redes-s3-5-t02",
              "label": "CSMA/CD"
            },
            {
              "id": "saep-redes-s3-5-t03",
              "label": "Autonegociação"
            },
            {
              "id": "saep-redes-s3-5-t04",
              "label": "Duplex mismatch"
            },
            {
              "id": "saep-redes-s3-5-t05",
              "label": "Flow control"
            },
            {
              "id": "saep-redes-s3-5-t06",
              "label": "IEEE 802.3 e suas variantes"
            }
          ]
        }
      ],
      "relatedTrackIds": [
        "networks"
      ],
      "hasLabSupport": false
    },
    {
      "id": "saep-redes-b04",
      "number": 4,
      "code": "04",
      "title": "IPv4, endereçamento e subnetting",
      "partId": "part-1",
      "partTitle": "PARTE I — Fundamentos de redes e comunicação de dados",
      "siacCompetencyIds": [
        "siac-instalacao-de-redes-de-computadores",
        "siac-estrutura-logica-da-rede"
      ],
      "subjects": [
        {
          "id": "saep-redes-s4-1",
          "code": "4.1",
          "title": "Fundamentos IPv4",
          "subtopics": [
            {
              "id": "saep-redes-s4-1-t01",
              "label": "Estrutura de 32 bits"
            },
            {
              "id": "saep-redes-s4-1-t02",
              "label": "Representação decimal pontuada"
            },
            {
              "id": "saep-redes-s4-1-t03",
              "label": "Conversão binário-decimal"
            },
            {
              "id": "saep-redes-s4-1-t04",
              "label": "Endereço de rede e endereço de host"
            },
            {
              "id": "saep-redes-s4-1-t05",
              "label": "Máscara de sub-rede"
            },
            {
              "id": "saep-redes-s4-1-t06",
              "label": "Prefixos CIDR"
            }
          ]
        },
        {
          "id": "saep-redes-s4-2",
          "code": "4.2",
          "title": "Classes e endereçamento",
          "subtopics": [
            {
              "id": "saep-redes-s4-2-t01",
              "label": "Classes A, B, C, D e E"
            },
            {
              "id": "saep-redes-s4-2-t02",
              "label": "Endereçamento classful e classless"
            },
            {
              "id": "saep-redes-s4-2-t03",
              "label": "Endereços públicos e privados"
            },
            {
              "id": "saep-redes-s4-2-t04",
              "label": "Faixas RFC 1918"
            },
            {
              "id": "saep-redes-s4-2-t05",
              "label": "Loopback"
            },
            {
              "id": "saep-redes-s4-2-t06",
              "label": "APIPA"
            },
            {
              "id": "saep-redes-s4-2-t07",
              "label": "Endereços reservados"
            },
            {
              "id": "saep-redes-s4-2-t08",
              "label": "Endereços especiais"
            }
          ]
        },
        {
          "id": "saep-redes-s4-3",
          "code": "4.3",
          "title": "Subnetting",
          "subtopics": [
            {
              "id": "saep-redes-s4-3-t01",
              "label": "Cálculo de sub-redes"
            },
            {
              "id": "saep-redes-s4-3-t02",
              "label": "Identificação de endereço de rede"
            },
            {
              "id": "saep-redes-s4-3-t03",
              "label": "Endereço de broadcast"
            },
            {
              "id": "saep-redes-s4-3-t04",
              "label": "Primeiro e último host"
            },
            {
              "id": "saep-redes-s4-3-t05",
              "label": "Quantidade de hosts por sub-rede"
            },
            {
              "id": "saep-redes-s4-3-t06",
              "label": "Empréstimo de bits"
            },
            {
              "id": "saep-redes-s4-3-t07",
              "label": "Máscaras e prefixos"
            },
            {
              "id": "saep-redes-s4-3-t08",
              "label": "Subnetting de diferentes redes"
            }
          ]
        },
        {
          "id": "saep-redes-s4-4",
          "code": "4.4",
          "title": "Técnicas avançadas",
          "subtopics": [
            {
              "id": "saep-redes-s4-4-t01",
              "label": "VLSM"
            },
            {
              "id": "saep-redes-s4-4-t02",
              "label": "CIDR"
            },
            {
              "id": "saep-redes-s4-4-t03",
              "label": "Sumarização de rotas"
            },
            {
              "id": "saep-redes-s4-4-t04",
              "label": "Supernetting"
            },
            {
              "id": "saep-redes-s4-4-t05",
              "label": "Planejamento de endereçamento"
            },
            {
              "id": "saep-redes-s4-4-t06",
              "label": "Divisão de redes por departamentos"
            },
            {
              "id": "saep-redes-s4-4-t07",
              "label": "Cálculo de sub-redes para diferentes quantidades de hosts"
            }
          ]
        },
        {
          "id": "saep-redes-s4-5",
          "code": "4.5",
          "title": "Configuração IP",
          "subtopics": [
            {
              "id": "saep-redes-s4-5-t01",
              "label": "Endereço IP estático"
            },
            {
              "id": "saep-redes-s4-5-t02",
              "label": "Endereço IP dinâmico"
            },
            {
              "id": "saep-redes-s4-5-t03",
              "label": "Máscara"
            },
            {
              "id": "saep-redes-s4-5-t04",
              "label": "Gateway padrão"
            },
            {
              "id": "saep-redes-s4-5-t05",
              "label": "DNS primário e secundário"
            },
            {
              "id": "saep-redes-s4-5-t06",
              "label": "DHCP"
            },
            {
              "id": "saep-redes-s4-5-t07",
              "label": "Conflitos de endereçamento"
            },
            {
              "id": "saep-redes-s4-5-t08",
              "label": "Diagnóstico de configurações incorretas"
            }
          ]
        }
      ],
      "relatedTrackIds": [
        "networks"
      ],
      "hasLabSupport": true
    },
    {
      "id": "saep-redes-b05",
      "number": 5,
      "code": "05",
      "title": "IPv6",
      "partId": "part-1",
      "partTitle": "PARTE I — Fundamentos de redes e comunicação de dados",
      "siacCompetencyIds": [
        "siac-instalacao-de-redes-de-computadores",
        "siac-integracao-de-redes",
        "siac-estrutura-logica-da-rede"
      ],
      "subjects": [
        {
          "id": "saep-redes-s5-1",
          "code": "5.1",
          "title": "Fundamentos",
          "subtopics": [
            {
              "id": "saep-redes-s5-1-t01",
              "label": "Endereços de 128 bits"
            },
            {
              "id": "saep-redes-s5-1-t02",
              "label": "Representação hexadecimal"
            },
            {
              "id": "saep-redes-s5-1-t03",
              "label": "Estrutura do endereço"
            },
            {
              "id": "saep-redes-s5-1-t04",
              "label": "Compressão e expansão"
            },
            {
              "id": "saep-redes-s5-1-t05",
              "label": "Prefixos"
            }
          ]
        },
        {
          "id": "saep-redes-s5-2",
          "code": "5.2",
          "title": "Tipos de endereços",
          "subtopics": [
            {
              "id": "saep-redes-s5-2-t01",
              "label": "Global Unicast"
            },
            {
              "id": "saep-redes-s5-2-t02",
              "label": "Link-local"
            },
            {
              "id": "saep-redes-s5-2-t03",
              "label": "Unique Local"
            },
            {
              "id": "saep-redes-s5-2-t04",
              "label": "Multicast"
            },
            {
              "id": "saep-redes-s5-2-t05",
              "label": "Anycast"
            },
            {
              "id": "saep-redes-s5-2-t06",
              "label": "Loopback"
            },
            {
              "id": "saep-redes-s5-2-t07",
              "label": "Unspecified"
            }
          ]
        },
        {
          "id": "saep-redes-s5-3",
          "code": "5.3",
          "title": "Funcionamento",
          "subtopics": [
            {
              "id": "saep-redes-s5-3-t01",
              "label": "SLAAC"
            },
            {
              "id": "saep-redes-s5-3-t02",
              "label": "DHCPv6"
            },
            {
              "id": "saep-redes-s5-3-t03",
              "label": "Neighbor Discovery Protocol (NDP)"
            },
            {
              "id": "saep-redes-s5-3-t04",
              "label": "Router Solicitation"
            },
            {
              "id": "saep-redes-s5-3-t05",
              "label": "Router Advertisement"
            },
            {
              "id": "saep-redes-s5-3-t06",
              "label": "Neighbor Solicitation"
            },
            {
              "id": "saep-redes-s5-3-t07",
              "label": "Neighbor Advertisement"
            },
            {
              "id": "saep-redes-s5-3-t08",
              "label": "DAD"
            }
          ]
        },
        {
          "id": "saep-redes-s5-4",
          "code": "5.4",
          "title": "Transição e coexistência",
          "subtopics": [
            {
              "id": "saep-redes-s5-4-t01",
              "label": "Dual Stack"
            },
            {
              "id": "saep-redes-s5-4-t02",
              "label": "Tunneling"
            },
            {
              "id": "saep-redes-s5-4-t03",
              "label": "NAT64"
            },
            {
              "id": "saep-redes-s5-4-t04",
              "label": "Diferenças entre IPv4 e IPv6"
            },
            {
              "id": "saep-redes-s5-4-t05",
              "label": "Vantagens e limitações"
            }
          ]
        }
      ],
      "relatedTrackIds": [
        "networks"
      ],
      "hasLabSupport": false
    },
    {
      "id": "saep-redes-b06",
      "number": 6,
      "code": "06",
      "title": "TCP, UDP e camada de transporte",
      "partId": "part-1",
      "partTitle": "PARTE I — Fundamentos de redes e comunicação de dados",
      "siacCompetencyIds": [
        "siac-instalacao-de-redes-de-computadores",
        "siac-integracao-de-redes",
        "siac-estrutura-logica-da-rede"
      ],
      "subjects": [
        {
          "id": "saep-redes-s6-1",
          "code": "6.1",
          "title": "TCP",
          "subtopics": [
            {
              "id": "saep-redes-s6-1-t01",
              "label": "Comunicação orientada à conexão"
            },
            {
              "id": "saep-redes-s6-1-t02",
              "label": "Three-way handshake"
            },
            {
              "id": "saep-redes-s6-1-t03",
              "label": "SYN, ACK e FIN"
            },
            {
              "id": "saep-redes-s6-1-t04",
              "label": "Encerramento de conexão"
            },
            {
              "id": "saep-redes-s6-1-t05",
              "label": "Sequenciamento"
            },
            {
              "id": "saep-redes-s6-1-t06",
              "label": "Confirmação de recebimento"
            },
            {
              "id": "saep-redes-s6-1-t07",
              "label": "Retransmissão"
            },
            {
              "id": "saep-redes-s6-1-t08",
              "label": "Controle de fluxo"
            },
            {
              "id": "saep-redes-s6-1-t09",
              "label": "Controle de congestionamento"
            },
            {
              "id": "saep-redes-s6-1-t10",
              "label": "Janela deslizante"
            }
          ]
        },
        {
          "id": "saep-redes-s6-2",
          "code": "6.2",
          "title": "UDP",
          "subtopics": [
            {
              "id": "saep-redes-s6-2-t01",
              "label": "Comunicação sem conexão"
            },
            {
              "id": "saep-redes-s6-2-t02",
              "label": "Datagramas"
            },
            {
              "id": "saep-redes-s6-2-t03",
              "label": "Cabeçalho UDP"
            },
            {
              "id": "saep-redes-s6-2-t04",
              "label": "Ausência de confirmação de entrega"
            },
            {
              "id": "saep-redes-s6-2-t05",
              "label": "Aplicações em tempo real"
            },
            {
              "id": "saep-redes-s6-2-t06",
              "label": "Comparação com TCP"
            }
          ]
        },
        {
          "id": "saep-redes-s6-3",
          "code": "6.3",
          "title": "Portas e sockets",
          "subtopics": [
            {
              "id": "saep-redes-s6-3-t01",
              "label": "Portas de origem e destino"
            },
            {
              "id": "saep-redes-s6-3-t02",
              "label": "Portas conhecidas, registradas e dinâmicas"
            },
            {
              "id": "saep-redes-s6-3-t03",
              "label": "Sockets"
            },
            {
              "id": "saep-redes-s6-3-t04",
              "label": "Comunicação entre processos"
            },
            {
              "id": "saep-redes-s6-3-t05",
              "label": "Multiplexação e demultiplexação"
            }
          ]
        },
        {
          "id": "saep-redes-s6-4",
          "code": "6.4",
          "title": "Análise de tráfego",
          "subtopics": [
            {
              "id": "saep-redes-s6-4-t01",
              "label": "TCP flags"
            },
            {
              "id": "saep-redes-s6-4-t02",
              "label": "SYN flood"
            },
            {
              "id": "saep-redes-s6-4-t03",
              "label": "Retransmissões"
            },
            {
              "id": "saep-redes-s6-4-t04",
              "label": "Timeouts"
            },
            {
              "id": "saep-redes-s6-4-t05",
              "label": "Portas abertas e fechadas"
            },
            {
              "id": "saep-redes-s6-4-t06",
              "label": "Conexões estabelecidas"
            },
            {
              "id": "saep-redes-s6-4-t07",
              "label": "Análise básica com Wireshark"
            }
          ]
        }
      ],
      "relatedTrackIds": [
        "networks"
      ],
      "hasLabSupport": true
    },
    {
      "id": "saep-redes-b07",
      "number": 7,
      "code": "07",
      "title": "Switching, VLAN e STP",
      "partId": "part-1",
      "partTitle": "PARTE I — Fundamentos de redes e comunicação de dados",
      "siacCompetencyIds": [
        "siac-instalacao-de-redes-de-computadores",
        "siac-servicos-de-rede-local",
        "siac-servicos-de-rede-corporativa",
        "siac-integracao-de-redes",
        "siac-estrutura-logica-da-rede"
      ],
      "subjects": [
        {
          "id": "saep-redes-s7-1",
          "code": "7.1",
          "title": "Switching",
          "subtopics": [
            {
              "id": "saep-redes-s7-1-t01",
              "label": "Funcionamento de switches gerenciáveis e não gerenciáveis"
            },
            {
              "id": "saep-redes-s7-1-t02",
              "label": "Tabelas MAC"
            },
            {
              "id": "saep-redes-s7-1-t03",
              "label": "Encaminhamento de quadros"
            },
            {
              "id": "saep-redes-s7-1-t04",
              "label": "Domínios de colisão e broadcast"
            },
            {
              "id": "saep-redes-s7-1-t05",
              "label": "Portas e interfaces"
            },
            {
              "id": "saep-redes-s7-1-t06",
              "label": "Velocidade e duplex"
            }
          ]
        },
        {
          "id": "saep-redes-s7-2",
          "code": "7.2",
          "title": "VLAN",
          "subtopics": [
            {
              "id": "saep-redes-s7-2-t01",
              "label": "Conceito de segmentação lógica"
            },
            {
              "id": "saep-redes-s7-2-t02",
              "label": "VLAN de dados"
            },
            {
              "id": "saep-redes-s7-2-t03",
              "label": "VLAN de voz"
            },
            {
              "id": "saep-redes-s7-2-t04",
              "label": "VLAN de gerenciamento"
            },
            {
              "id": "saep-redes-s7-2-t05",
              "label": "VLAN nativa"
            },
            {
              "id": "saep-redes-s7-2-t06",
              "label": "Access e Trunk"
            },
            {
              "id": "saep-redes-s7-2-t07",
              "label": "IEEE 802.1Q"
            },
            {
              "id": "saep-redes-s7-2-t08",
              "label": "VLAN tagging"
            },
            {
              "id": "saep-redes-s7-2-t09",
              "label": "VLAN hopping"
            },
            {
              "id": "saep-redes-s7-2-t10",
              "label": "Comunicação inter-VLAN"
            }
          ]
        },
        {
          "id": "saep-redes-s7-3",
          "code": "7.3",
          "title": "Roteamento inter-VLAN",
          "subtopics": [
            {
              "id": "saep-redes-s7-3-t01",
              "label": "Router-on-a-stick"
            },
            {
              "id": "saep-redes-s7-3-t02",
              "label": "Subinterfaces"
            },
            {
              "id": "saep-redes-s7-3-t03",
              "label": "Switch camada 3"
            },
            {
              "id": "saep-redes-s7-3-t04",
              "label": "SVIs"
            },
            {
              "id": "saep-redes-s7-3-t05",
              "label": "Gateways de VLAN"
            },
            {
              "id": "saep-redes-s7-3-t06",
              "label": "Configuração e troubleshooting"
            }
          ]
        },
        {
          "id": "saep-redes-s7-4",
          "code": "7.4",
          "title": "STP",
          "subtopics": [
            {
              "id": "saep-redes-s7-4-t01",
              "label": "Finalidade do Spanning Tree Protocol"
            },
            {
              "id": "saep-redes-s7-4-t02",
              "label": "Prevenção de loops"
            },
            {
              "id": "saep-redes-s7-4-t03",
              "label": "BPDU"
            },
            {
              "id": "saep-redes-s7-4-t04",
              "label": "Root Bridge"
            },
            {
              "id": "saep-redes-s7-4-t05",
              "label": "Root Port"
            },
            {
              "id": "saep-redes-s7-4-t06",
              "label": "Designated Port"
            },
            {
              "id": "saep-redes-s7-4-t07",
              "label": "Alternate Port"
            },
            {
              "id": "saep-redes-s7-4-t08",
              "label": "Estados e transições"
            },
            {
              "id": "saep-redes-s7-4-t09",
              "label": "Cálculo de custos"
            },
            {
              "id": "saep-redes-s7-4-t10",
              "label": "Prioridade de bridge"
            }
          ]
        },
        {
          "id": "saep-redes-s7-5",
          "code": "7.5",
          "title": "Variantes e segurança",
          "subtopics": [
            {
              "id": "saep-redes-s7-5-t01",
              "label": "STP"
            },
            {
              "id": "saep-redes-s7-5-t02",
              "label": "RSTP"
            },
            {
              "id": "saep-redes-s7-5-t03",
              "label": "MSTP"
            },
            {
              "id": "saep-redes-s7-5-t04",
              "label": "PortFast"
            },
            {
              "id": "saep-redes-s7-5-t05",
              "label": "BPDU Guard"
            },
            {
              "id": "saep-redes-s7-5-t06",
              "label": "Root Guard"
            },
            {
              "id": "saep-redes-s7-5-t07",
              "label": "Loop Guard"
            },
            {
              "id": "saep-redes-s7-5-t08",
              "label": "Port Security"
            },
            {
              "id": "saep-redes-s7-5-t09",
              "label": "Segurança das portas de switch"
            }
          ]
        }
      ],
      "relatedTrackIds": [
        "networks"
      ],
      "hasLabSupport": true
    },
    {
      "id": "saep-redes-b08",
      "number": 8,
      "code": "08",
      "title": "Roteamento",
      "partId": "part-1",
      "partTitle": "PARTE I — Fundamentos de redes e comunicação de dados",
      "siacCompetencyIds": [
        "siac-instalacao-de-redes-de-computadores",
        "siac-servicos-de-rede-corporativa",
        "siac-integracao-de-redes",
        "siac-estrutura-logica-da-rede"
      ],
      "subjects": [
        {
          "id": "saep-redes-s8-1",
          "code": "8.1",
          "title": "Fundamentos",
          "subtopics": [
            {
              "id": "saep-redes-s8-1-t01",
              "label": "Conceito de roteamento"
            },
            {
              "id": "saep-redes-s8-1-t02",
              "label": "Roteamento entre redes"
            },
            {
              "id": "saep-redes-s8-1-t03",
              "label": "Tabela de roteamento"
            },
            {
              "id": "saep-redes-s8-1-t04",
              "label": "Next hop"
            },
            {
              "id": "saep-redes-s8-1-t05",
              "label": "Interface de saída"
            },
            {
              "id": "saep-redes-s8-1-t06",
              "label": "Rota conectada"
            },
            {
              "id": "saep-redes-s8-1-t07",
              "label": "Rota estática"
            },
            {
              "id": "saep-redes-s8-1-t08",
              "label": "Rota padrão"
            },
            {
              "id": "saep-redes-s8-1-t09",
              "label": "Rota dinâmica"
            }
          ]
        },
        {
          "id": "saep-redes-s8-2",
          "code": "8.2",
          "title": "Seleção de rotas",
          "subtopics": [
            {
              "id": "saep-redes-s8-2-t01",
              "label": "Longest Prefix Match"
            },
            {
              "id": "saep-redes-s8-2-t02",
              "label": "Administrative Distance"
            },
            {
              "id": "saep-redes-s8-2-t03",
              "label": "Métricas"
            },
            {
              "id": "saep-redes-s8-2-t04",
              "label": "Custo"
            },
            {
              "id": "saep-redes-s8-2-t05",
              "label": "Redundância"
            },
            {
              "id": "saep-redes-s8-2-t06",
              "label": "Balanceamento de carga"
            }
          ]
        },
        {
          "id": "saep-redes-s8-3",
          "code": "8.3",
          "title": "Protocolos de roteamento",
          "subtopics": [
            {
              "id": "saep-redes-s8-3-t01",
              "label": "RIP"
            },
            {
              "id": "saep-redes-s8-3-t02",
              "label": "OSPF"
            },
            {
              "id": "saep-redes-s8-3-t03",
              "label": "EIGRP"
            },
            {
              "id": "saep-redes-s8-3-t04",
              "label": "BGP",
              "tier": "deepening",
              "note": "Margem de aprofundamento técnico prevista na matriz (não implica cobrança obrigatória na prova)."
            },
            {
              "id": "saep-redes-s8-3-t05",
              "label": "Protocolos distance vector"
            },
            {
              "id": "saep-redes-s8-3-t06",
              "label": "Link state"
            },
            {
              "id": "saep-redes-s8-3-t07",
              "label": "Path vector"
            },
            {
              "id": "saep-redes-s8-3-t08",
              "label": "Sistemas autônomos"
            }
          ]
        },
        {
          "id": "saep-redes-s8-4",
          "code": "8.4",
          "title": "OSPF",
          "subtopics": [
            {
              "id": "saep-redes-s8-4-t01",
              "label": "Funcionamento"
            },
            {
              "id": "saep-redes-s8-4-t02",
              "label": "Áreas"
            },
            {
              "id": "saep-redes-s8-4-t03",
              "label": "Área 0"
            },
            {
              "id": "saep-redes-s8-4-t04",
              "label": "Hello e Dead Interval"
            },
            {
              "id": "saep-redes-s8-4-t05",
              "label": "Neighbor e adjacency"
            },
            {
              "id": "saep-redes-s8-4-t06",
              "label": "DR e BDR"
            },
            {
              "id": "saep-redes-s8-4-t07",
              "label": "LSAs"
            },
            {
              "id": "saep-redes-s8-4-t08",
              "label": "LSDB"
            },
            {
              "id": "saep-redes-s8-4-t09",
              "label": "Algoritmo SPF"
            },
            {
              "id": "saep-redes-s8-4-t10",
              "label": "Métrica de custo"
            },
            {
              "id": "saep-redes-s8-4-t11",
              "label": "OSPFv2 e OSPFv3"
            }
          ]
        },
        {
          "id": "saep-redes-s8-5",
          "code": "8.5",
          "title": "Configuração e diagnóstico",
          "subtopics": [
            {
              "id": "saep-redes-s8-5-t01",
              "label": "Configuração de rotas estáticas"
            },
            {
              "id": "saep-redes-s8-5-t02",
              "label": "Configuração de rota padrão"
            },
            {
              "id": "saep-redes-s8-5-t03",
              "label": "Rotas dinâmicas"
            },
            {
              "id": "saep-redes-s8-5-t04",
              "label": "Verificação de tabelas"
            },
            {
              "id": "saep-redes-s8-5-t05",
              "label": "Problemas de next hop"
            },
            {
              "id": "saep-redes-s8-5-t06",
              "label": "Rotas ausentes"
            },
            {
              "id": "saep-redes-s8-5-t07",
              "label": "Loops de roteamento"
            },
            {
              "id": "saep-redes-s8-5-t08",
              "label": "Roteamento assimétrico"
            }
          ]
        }
      ],
      "relatedTrackIds": [
        "networks"
      ],
      "hasLabSupport": true,
      "deepeningTopicsNote": "Inclui BGP como tópico de aprofundamento técnico além do núcleo típico."
    },
    {
      "id": "saep-redes-b09",
      "number": 9,
      "code": "09",
      "title": "Protocolos, portas e serviços de rede",
      "partId": "part-1",
      "partTitle": "PARTE I — Fundamentos de redes e comunicação de dados",
      "siacCompetencyIds": [
        "siac-instalacao-de-redes-de-computadores",
        "siac-servicos-de-rede-local",
        "siac-servicos-de-rede-corporativa",
        "siac-integracao-de-redes",
        "siac-estrutura-logica-da-rede"
      ],
      "subjects": [
        {
          "id": "saep-redes-s9-1",
          "code": "9.1",
          "title": "Protocolos de infraestrutura",
          "subtopics": [
            {
              "id": "saep-redes-s9-1-t01",
              "label": "ARP"
            },
            {
              "id": "saep-redes-s9-1-t02",
              "label": "ICMP"
            },
            {
              "id": "saep-redes-s9-1-t03",
              "label": "DHCP"
            },
            {
              "id": "saep-redes-s9-1-t04",
              "label": "DNS"
            },
            {
              "id": "saep-redes-s9-1-t05",
              "label": "NDP"
            },
            {
              "id": "saep-redes-s9-1-t06",
              "label": "NTP"
            }
          ]
        },
        {
          "id": "saep-redes-s9-2",
          "code": "9.2",
          "title": "Protocolos de aplicação",
          "subtopics": [
            {
              "id": "saep-redes-s9-2-t01",
              "label": "HTTP"
            },
            {
              "id": "saep-redes-s9-2-t02",
              "label": "HTTPS"
            },
            {
              "id": "saep-redes-s9-2-t03",
              "label": "FTP"
            },
            {
              "id": "saep-redes-s9-2-t04",
              "label": "FTPS"
            },
            {
              "id": "saep-redes-s9-2-t05",
              "label": "SFTP"
            },
            {
              "id": "saep-redes-s9-2-t06",
              "label": "SSH"
            },
            {
              "id": "saep-redes-s9-2-t07",
              "label": "Telnet"
            },
            {
              "id": "saep-redes-s9-2-t08",
              "label": "SMTP"
            },
            {
              "id": "saep-redes-s9-2-t09",
              "label": "POP3"
            },
            {
              "id": "saep-redes-s9-2-t10",
              "label": "IMAP"
            },
            {
              "id": "saep-redes-s9-2-t11",
              "label": "SMB"
            },
            {
              "id": "saep-redes-s9-2-t12",
              "label": "LDAP"
            },
            {
              "id": "saep-redes-s9-2-t13",
              "label": "SNMP"
            },
            {
              "id": "saep-redes-s9-2-t14",
              "label": "Syslog"
            }
          ]
        },
        {
          "id": "saep-redes-s9-3",
          "code": "9.3",
          "title": "Portas importantes",
          "subtopics": [
            {
              "id": "saep-redes-s9-3-t01",
              "label": "Porta 20/21 — FTP"
            },
            {
              "id": "saep-redes-s9-3-t02",
              "label": "Porta 22 — SSH/SFTP"
            },
            {
              "id": "saep-redes-s9-3-t03",
              "label": "Porta 23 — Telnet"
            },
            {
              "id": "saep-redes-s9-3-t04",
              "label": "Porta 25 — SMTP"
            },
            {
              "id": "saep-redes-s9-3-t05",
              "label": "Porta 53 — DNS"
            },
            {
              "id": "saep-redes-s9-3-t06",
              "label": "Porta 67/68 — DHCP"
            },
            {
              "id": "saep-redes-s9-3-t07",
              "label": "Porta 69 — TFTP"
            },
            {
              "id": "saep-redes-s9-3-t08",
              "label": "Porta 80 — HTTP"
            },
            {
              "id": "saep-redes-s9-3-t09",
              "label": "Porta 110 — POP3"
            },
            {
              "id": "saep-redes-s9-3-t10",
              "label": "Porta 123 — NTP"
            },
            {
              "id": "saep-redes-s9-3-t11",
              "label": "Porta 143 — IMAP"
            },
            {
              "id": "saep-redes-s9-3-t12",
              "label": "Porta 161/162 — SNMP"
            },
            {
              "id": "saep-redes-s9-3-t13",
              "label": "Porta 389 — LDAP"
            },
            {
              "id": "saep-redes-s9-3-t14",
              "label": "Porta 443 — HTTPS"
            },
            {
              "id": "saep-redes-s9-3-t15",
              "label": "Porta 445 — SMB"
            },
            {
              "id": "saep-redes-s9-3-t16",
              "label": "Porta 465/587 — SMTP seguro/submissão"
            },
            {
              "id": "saep-redes-s9-3-t17",
              "label": "Porta 514 — Syslog"
            },
            {
              "id": "saep-redes-s9-3-t18",
              "label": "Porta 636 — LDAPS"
            },
            {
              "id": "saep-redes-s9-3-t19",
              "label": "Porta 993 — IMAPS"
            },
            {
              "id": "saep-redes-s9-3-t20",
              "label": "Porta 995 — POP3S"
            },
            {
              "id": "saep-redes-s9-3-t21",
              "label": "Porta 3389 — RDP"
            }
          ],
          "portTable": [
            {
              "id": "saep-redes-s9-3-p01",
              "port": "20/21",
              "service": "FTP"
            },
            {
              "id": "saep-redes-s9-3-p02",
              "port": "22",
              "service": "SSH/SFTP"
            },
            {
              "id": "saep-redes-s9-3-p03",
              "port": "23",
              "service": "Telnet"
            },
            {
              "id": "saep-redes-s9-3-p04",
              "port": "25",
              "service": "SMTP"
            },
            {
              "id": "saep-redes-s9-3-p05",
              "port": "53",
              "service": "DNS"
            },
            {
              "id": "saep-redes-s9-3-p06",
              "port": "67/68",
              "service": "DHCP"
            },
            {
              "id": "saep-redes-s9-3-p07",
              "port": "69",
              "service": "TFTP"
            },
            {
              "id": "saep-redes-s9-3-p08",
              "port": "80",
              "service": "HTTP"
            },
            {
              "id": "saep-redes-s9-3-p09",
              "port": "110",
              "service": "POP3"
            },
            {
              "id": "saep-redes-s9-3-p10",
              "port": "123",
              "service": "NTP"
            },
            {
              "id": "saep-redes-s9-3-p11",
              "port": "143",
              "service": "IMAP"
            },
            {
              "id": "saep-redes-s9-3-p12",
              "port": "161/162",
              "service": "SNMP"
            },
            {
              "id": "saep-redes-s9-3-p13",
              "port": "389",
              "service": "LDAP"
            },
            {
              "id": "saep-redes-s9-3-p14",
              "port": "443",
              "service": "HTTPS"
            },
            {
              "id": "saep-redes-s9-3-p15",
              "port": "445",
              "service": "SMB"
            },
            {
              "id": "saep-redes-s9-3-p16",
              "port": "465/587",
              "service": "SMTP seguro/submissão"
            },
            {
              "id": "saep-redes-s9-3-p17",
              "port": "514",
              "service": "Syslog"
            },
            {
              "id": "saep-redes-s9-3-p18",
              "port": "636",
              "service": "LDAPS"
            },
            {
              "id": "saep-redes-s9-3-p19",
              "port": "993",
              "service": "IMAPS"
            },
            {
              "id": "saep-redes-s9-3-p20",
              "port": "995",
              "service": "POP3S"
            },
            {
              "id": "saep-redes-s9-3-p21",
              "port": "3389",
              "service": "RDP"
            }
          ]
        },
        {
          "id": "saep-redes-s9-4",
          "code": "9.4",
          "title": "Segurança e funcionamento",
          "subtopics": [
            {
              "id": "saep-redes-s9-4-t01",
              "label": "Protocolos criptografados e não criptografados"
            },
            {
              "id": "saep-redes-s9-4-t02",
              "label": "Portas TCP e UDP"
            },
            {
              "id": "saep-redes-s9-4-t03",
              "label": "Serviços e processos associados"
            },
            {
              "id": "saep-redes-s9-4-t04",
              "label": "Firewall e filtragem de portas"
            },
            {
              "id": "saep-redes-s9-4-t05",
              "label": "Análise de conexões"
            },
            {
              "id": "saep-redes-s9-4-t06",
              "label": "Diagnóstico de serviços indisponíveis"
            }
          ]
        }
      ],
      "relatedTrackIds": [
        "networks"
      ],
      "hasLabSupport": true
    },
    {
      "id": "saep-redes-b10",
      "number": 10,
      "code": "10",
      "title": "Serviços de rede",
      "partId": "part-2",
      "partTitle": "PARTE II — Servidores e sistemas operacionais",
      "siacCompetencyIds": [
        "siac-configuracao-de-servidores",
        "siac-servicos-de-rede-local",
        "siac-servicos-de-rede-corporativa",
        "siac-estrutura-logica-da-rede"
      ],
      "subjects": [
        {
          "id": "saep-redes-s10-1",
          "code": "10.1",
          "title": "DHCP",
          "subtopics": [
            {
              "id": "saep-redes-s10-1-t01",
              "label": "DORA: Discover, Offer, Request e Acknowledge"
            },
            {
              "id": "saep-redes-s10-1-t02",
              "label": "DHCP Scope"
            },
            {
              "id": "saep-redes-s10-1-t03",
              "label": "Lease"
            },
            {
              "id": "saep-redes-s10-1-t04",
              "label": "Reservation"
            },
            {
              "id": "saep-redes-s10-1-t05",
              "label": "Exclusion"
            },
            {
              "id": "saep-redes-s10-1-t06",
              "label": "Relay Agent"
            },
            {
              "id": "saep-redes-s10-1-t07",
              "label": "DHCP Snooping"
            },
            {
              "id": "saep-redes-s10-1-t08",
              "label": "Troubleshooting de DHCP"
            }
          ]
        },
        {
          "id": "saep-redes-s10-2",
          "code": "10.2",
          "title": "DNS",
          "subtopics": [
            {
              "id": "saep-redes-s10-2-t01",
              "label": "Resolução direta e reversa"
            },
            {
              "id": "saep-redes-s10-2-t02",
              "label": "Domínios e zonas"
            },
            {
              "id": "saep-redes-s10-2-t03",
              "label": "Root servers"
            },
            {
              "id": "saep-redes-s10-2-t04",
              "label": "TLD"
            },
            {
              "id": "saep-redes-s10-2-t05",
              "label": "Authoritative e recursive DNS"
            },
            {
              "id": "saep-redes-s10-2-t06",
              "label": "Cache"
            },
            {
              "id": "saep-redes-s10-2-t07",
              "label": "TTL"
            },
            {
              "id": "saep-redes-s10-2-t08",
              "label": "Registros A, AAAA, CNAME, MX, NS, PTR, TXT e SRV"
            },
            {
              "id": "saep-redes-s10-2-t09",
              "label": "DNSSEC"
            },
            {
              "id": "saep-redes-s10-2-t10",
              "label": "Troubleshooting"
            }
          ]
        },
        {
          "id": "saep-redes-s10-3",
          "code": "10.3",
          "title": "Serviços adicionais",
          "subtopics": [
            {
              "id": "saep-redes-s10-3-t01",
              "label": "Servidores Web"
            },
            {
              "id": "saep-redes-s10-3-t02",
              "label": "Compartilhamento de arquivos"
            },
            {
              "id": "saep-redes-s10-3-t03",
              "label": "Impressão em rede"
            },
            {
              "id": "saep-redes-s10-3-t04",
              "label": "Proxy"
            },
            {
              "id": "saep-redes-s10-3-t05",
              "label": "VPN"
            },
            {
              "id": "saep-redes-s10-3-t06",
              "label": "Autenticação"
            },
            {
              "id": "saep-redes-s10-3-t07",
              "label": "Diretórios"
            },
            {
              "id": "saep-redes-s10-3-t08",
              "label": "Sincronização de horário"
            }
          ]
        },
        {
          "id": "saep-redes-s10-4",
          "code": "10.4",
          "title": "Arquitetura de serviços",
          "subtopics": [
            {
              "id": "saep-redes-s10-4-t01",
              "label": "Cliente-servidor"
            },
            {
              "id": "saep-redes-s10-4-t02",
              "label": "Serviços locais e corporativos"
            },
            {
              "id": "saep-redes-s10-4-t03",
              "label": "Dependências entre serviços"
            },
            {
              "id": "saep-redes-s10-4-t04",
              "label": "Alta disponibilidade"
            },
            {
              "id": "saep-redes-s10-4-t05",
              "label": "Redundância"
            },
            {
              "id": "saep-redes-s10-4-t06",
              "label": "Backup e recuperação"
            }
          ]
        }
      ],
      "relatedTrackIds": [
        "networks",
        "linux"
      ],
      "hasLabSupport": true
    },
    {
      "id": "saep-redes-b11",
      "number": 11,
      "code": "11",
      "title": "Linux e administração de sistemas",
      "partId": "part-2",
      "partTitle": "PARTE II — Servidores e sistemas operacionais",
      "siacCompetencyIds": [
        "siac-configuracao-de-servidores",
        "siac-servicos-de-rede-local",
        "siac-servicos-de-rede-corporativa"
      ],
      "subjects": [
        {
          "id": "saep-redes-s11-1",
          "code": "11.1",
          "title": "Fundamentos",
          "subtopics": [
            {
              "id": "saep-redes-s11-1-t01",
              "label": "Distribuições Linux"
            },
            {
              "id": "saep-redes-s11-1-t02",
              "label": "Kernel"
            },
            {
              "id": "saep-redes-s11-1-t03",
              "label": "Shell"
            },
            {
              "id": "saep-redes-s11-1-t04",
              "label": "Terminal"
            },
            {
              "id": "saep-redes-s11-1-t05",
              "label": "Sistema de arquivos"
            },
            {
              "id": "saep-redes-s11-1-t06",
              "label": "Hierarquia de diretórios"
            }
          ]
        },
        {
          "id": "saep-redes-s11-2",
          "code": "11.2",
          "title": "Comandos essenciais",
          "subtopics": [
            {
              "id": "saep-redes-s11-2-t01",
              "label": "pwd, ls, cd"
            },
            {
              "id": "saep-redes-s11-2-t02",
              "label": "mkdir, rmdir"
            },
            {
              "id": "saep-redes-s11-2-t03",
              "label": "cp, mv, rm"
            },
            {
              "id": "saep-redes-s11-2-t04",
              "label": "cat, less, head, tail"
            },
            {
              "id": "saep-redes-s11-2-t05",
              "label": "grep, find, locate"
            },
            {
              "id": "saep-redes-s11-2-t06",
              "label": "chmod, chown"
            },
            {
              "id": "saep-redes-s11-2-t07",
              "label": "ps, top, kill"
            },
            {
              "id": "saep-redes-s11-2-t08",
              "label": "df, du, free"
            },
            {
              "id": "saep-redes-s11-2-t09",
              "label": "man, sudo"
            }
          ]
        },
        {
          "id": "saep-redes-s11-3",
          "code": "11.3",
          "title": "Administração",
          "subtopics": [
            {
              "id": "saep-redes-s11-3-t01",
              "label": "Usuários e grupos"
            },
            {
              "id": "saep-redes-s11-3-t02",
              "label": "Permissões"
            },
            {
              "id": "saep-redes-s11-3-t03",
              "label": "Processos"
            },
            {
              "id": "saep-redes-s11-3-t04",
              "label": "Serviços"
            },
            {
              "id": "saep-redes-s11-3-t05",
              "label": "systemd"
            },
            {
              "id": "saep-redes-s11-3-t06",
              "label": "Inicialização"
            },
            {
              "id": "saep-redes-s11-3-t07",
              "label": "Pacotes e repositórios"
            },
            {
              "id": "saep-redes-s11-3-t08",
              "label": "Agendamento com cron"
            }
          ]
        },
        {
          "id": "saep-redes-s11-4",
          "code": "11.4",
          "title": "Administração de rede",
          "subtopics": [
            {
              "id": "saep-redes-s11-4-t01",
              "label": "ip"
            },
            {
              "id": "saep-redes-s11-4-t02",
              "label": "ip route"
            },
            {
              "id": "saep-redes-s11-4-t03",
              "label": "ping"
            },
            {
              "id": "saep-redes-s11-4-t04",
              "label": "traceroute"
            },
            {
              "id": "saep-redes-s11-4-t05",
              "label": "ss"
            },
            {
              "id": "saep-redes-s11-4-t06",
              "label": "ip neigh"
            },
            {
              "id": "saep-redes-s11-4-t07",
              "label": "Configuração de interfaces"
            },
            {
              "id": "saep-redes-s11-4-t08",
              "label": "DNS e resolução de nomes"
            },
            {
              "id": "saep-redes-s11-4-t09",
              "label": "Netplan"
            },
            {
              "id": "saep-redes-s11-4-t10",
              "label": "Firewall com UFW e conceitos de nftables"
            }
          ]
        },
        {
          "id": "saep-redes-s11-5",
          "code": "11.5",
          "title": "Segurança e diagnóstico",
          "subtopics": [
            {
              "id": "saep-redes-s11-5-t01",
              "label": "SSH"
            },
            {
              "id": "saep-redes-s11-5-t02",
              "label": "Autenticação"
            },
            {
              "id": "saep-redes-s11-5-t03",
              "label": "Logs"
            },
            {
              "id": "saep-redes-s11-5-t04",
              "label": "/var/log"
            },
            {
              "id": "saep-redes-s11-5-t05",
              "label": "Journald"
            },
            {
              "id": "saep-redes-s11-5-t06",
              "label": "Atualizações"
            },
            {
              "id": "saep-redes-s11-5-t07",
              "label": "Hardening"
            },
            {
              "id": "saep-redes-s11-5-t08",
              "label": "Análise de processos"
            },
            {
              "id": "saep-redes-s11-5-t09",
              "label": "Diagnóstico de serviços"
            }
          ]
        }
      ],
      "relatedTrackIds": [
        "linux"
      ],
      "hasLabSupport": true
    },
    {
      "id": "saep-redes-b12",
      "number": 12,
      "code": "12",
      "title": "Windows e Windows Server",
      "partId": "part-2",
      "partTitle": "PARTE II — Servidores e sistemas operacionais",
      "siacCompetencyIds": [
        "siac-configuracao-de-servidores",
        "siac-servicos-de-rede-local",
        "siac-servicos-de-rede-corporativa"
      ],
      "subjects": [
        {
          "id": "saep-redes-s12-1",
          "code": "12.1",
          "title": "Fundamentos",
          "subtopics": [
            {
              "id": "saep-redes-s12-1-t01",
              "label": "Windows cliente e servidor"
            },
            {
              "id": "saep-redes-s12-1-t02",
              "label": "Sistemas de arquivos"
            },
            {
              "id": "saep-redes-s12-1-t03",
              "label": "NTFS"
            },
            {
              "id": "saep-redes-s12-1-t04",
              "label": "FAT32"
            },
            {
              "id": "saep-redes-s12-1-t05",
              "label": "ExFAT"
            },
            {
              "id": "saep-redes-s12-1-t06",
              "label": "Contas locais"
            },
            {
              "id": "saep-redes-s12-1-t07",
              "label": "Contas de domínio"
            }
          ]
        },
        {
          "id": "saep-redes-s12-2",
          "code": "12.2",
          "title": "Administração",
          "subtopics": [
            {
              "id": "saep-redes-s12-2-t01",
              "label": "Usuários e grupos"
            },
            {
              "id": "saep-redes-s12-2-t02",
              "label": "Permissões NTFS"
            },
            {
              "id": "saep-redes-s12-2-t03",
              "label": "Serviços"
            },
            {
              "id": "saep-redes-s12-2-t04",
              "label": "Processos"
            },
            {
              "id": "saep-redes-s12-2-t05",
              "label": "Gerenciamento de dispositivos"
            },
            {
              "id": "saep-redes-s12-2-t06",
              "label": "Event Viewer"
            },
            {
              "id": "saep-redes-s12-2-t07",
              "label": "PowerShell"
            },
            {
              "id": "saep-redes-s12-2-t08",
              "label": "Gerenciamento de discos"
            }
          ]
        },
        {
          "id": "saep-redes-s12-3",
          "code": "12.3",
          "title": "Windows Server",
          "subtopics": [
            {
              "id": "saep-redes-s12-3-t01",
              "label": "Instalação"
            },
            {
              "id": "saep-redes-s12-3-t02",
              "label": "Roles e Features"
            },
            {
              "id": "saep-redes-s12-3-t03",
              "label": "Server Manager"
            },
            {
              "id": "saep-redes-s12-3-t04",
              "label": "Active Directory Domain Services"
            },
            {
              "id": "saep-redes-s12-3-t05",
              "label": "Domínios"
            },
            {
              "id": "saep-redes-s12-3-t06",
              "label": "Controladores de domínio"
            },
            {
              "id": "saep-redes-s12-3-t07",
              "label": "Unidades organizacionais"
            },
            {
              "id": "saep-redes-s12-3-t08",
              "label": "Group Policy Objects"
            },
            {
              "id": "saep-redes-s12-3-t09",
              "label": "DNS integrado ao AD"
            },
            {
              "id": "saep-redes-s12-3-t10",
              "label": "DHCP Server"
            }
          ]
        },
        {
          "id": "saep-redes-s12-4",
          "code": "12.4",
          "title": "Compartilhamento e administração",
          "subtopics": [
            {
              "id": "saep-redes-s12-4-t01",
              "label": "Compartilhamentos SMB"
            },
            {
              "id": "saep-redes-s12-4-t02",
              "label": "Permissões de compartilhamento"
            },
            {
              "id": "saep-redes-s12-4-t03",
              "label": "Permissões NTFS"
            },
            {
              "id": "saep-redes-s12-4-t04",
              "label": "Impressoras"
            },
            {
              "id": "saep-redes-s12-4-t05",
              "label": "Mapeamento de unidades"
            },
            {
              "id": "saep-redes-s12-4-t06",
              "label": "Remote Desktop Services"
            },
            {
              "id": "saep-redes-s12-4-t07",
              "label": "Administração remota"
            }
          ]
        },
        {
          "id": "saep-redes-s12-5",
          "code": "12.5",
          "title": "Diagnóstico",
          "subtopics": [
            {
              "id": "saep-redes-s12-5-t01",
              "label": "ipconfig"
            },
            {
              "id": "saep-redes-s12-5-t02",
              "label": "ping"
            },
            {
              "id": "saep-redes-s12-5-t03",
              "label": "tracert"
            },
            {
              "id": "saep-redes-s12-5-t04",
              "label": "nslookup"
            },
            {
              "id": "saep-redes-s12-5-t05",
              "label": "netstat"
            },
            {
              "id": "saep-redes-s12-5-t06",
              "label": "route"
            },
            {
              "id": "saep-redes-s12-5-t07",
              "label": "Get-NetIPConfiguration"
            },
            {
              "id": "saep-redes-s12-5-t08",
              "label": "Test-NetConnection"
            },
            {
              "id": "saep-redes-s12-5-t09",
              "label": "Logs e eventos"
            }
          ]
        }
      ]
    },
    {
      "id": "saep-redes-b13",
      "number": 13,
      "code": "13",
      "title": "Samba e compartilhamento de arquivos",
      "partId": "part-2",
      "partTitle": "PARTE II — Servidores e sistemas operacionais",
      "siacCompetencyIds": [
        "siac-configuracao-de-servidores",
        "siac-servicos-de-rede-local",
        "siac-servicos-de-rede-corporativa"
      ],
      "subjects": [
        {
          "id": "saep-redes-s13-1",
          "code": "13.1",
          "title": "Fundamentos",
          "subtopics": [
            {
              "id": "saep-redes-s13-1-t01",
              "label": "SMB"
            },
            {
              "id": "saep-redes-s13-1-t02",
              "label": "CIFS"
            },
            {
              "id": "saep-redes-s13-1-t03",
              "label": "Samba"
            },
            {
              "id": "saep-redes-s13-1-t04",
              "label": "Compatibilidade Windows/Linux"
            },
            {
              "id": "saep-redes-s13-1-t05",
              "label": "Workgroup"
            },
            {
              "id": "saep-redes-s13-1-t06",
              "label": "Domínio"
            }
          ]
        },
        {
          "id": "saep-redes-s13-2",
          "code": "13.2",
          "title": "Configuração",
          "subtopics": [
            {
              "id": "saep-redes-s13-2-t01",
              "label": "smb.conf"
            },
            {
              "id": "saep-redes-s13-2-t02",
              "label": "Shares"
            },
            {
              "id": "saep-redes-s13-2-t03",
              "label": "Caminhos"
            },
            {
              "id": "saep-redes-s13-2-t04",
              "label": "Usuários"
            },
            {
              "id": "saep-redes-s13-2-t05",
              "label": "Grupos"
            },
            {
              "id": "saep-redes-s13-2-t06",
              "label": "Autenticação"
            },
            {
              "id": "saep-redes-s13-2-t07",
              "label": "Permissões"
            },
            {
              "id": "saep-redes-s13-2-t08",
              "label": "Máscaras de criação"
            },
            {
              "id": "saep-redes-s13-2-t09",
              "label": "Browseable e read-only"
            }
          ]
        },
        {
          "id": "saep-redes-s13-3",
          "code": "13.3",
          "title": "Administração",
          "subtopics": [
            {
              "id": "saep-redes-s13-3-t01",
              "label": "smbpasswd"
            },
            {
              "id": "saep-redes-s13-3-t02",
              "label": "testparm"
            },
            {
              "id": "saep-redes-s13-3-t03",
              "label": "smbclient"
            },
            {
              "id": "saep-redes-s13-3-t04",
              "label": "Montagem de compartilhamentos"
            },
            {
              "id": "saep-redes-s13-3-t05",
              "label": "Integração com Active Directory"
            },
            {
              "id": "saep-redes-s13-3-t06",
              "label": "Logs"
            }
          ]
        },
        {
          "id": "saep-redes-s13-4",
          "code": "13.4",
          "title": "Segurança e diagnóstico",
          "subtopics": [
            {
              "id": "saep-redes-s13-4-t01",
              "label": "Controle de acesso"
            },
            {
              "id": "saep-redes-s13-4-t02",
              "label": "Permissões conflitantes"
            },
            {
              "id": "saep-redes-s13-4-t03",
              "label": "Falhas de autenticação"
            },
            {
              "id": "saep-redes-s13-4-t04",
              "label": "Indisponibilidade de compartilhamentos"
            },
            {
              "id": "saep-redes-s13-4-t05",
              "label": "Problemas de resolução de nomes"
            }
          ]
        }
      ],
      "relatedTrackIds": [
        "linux"
      ],
      "hasLabSupport": true
    },
    {
      "id": "saep-redes-b14",
      "number": 14,
      "code": "14",
      "title": "Apache e serviços Web",
      "partId": "part-2",
      "partTitle": "PARTE II — Servidores e sistemas operacionais",
      "siacCompetencyIds": [
        "siac-configuracao-de-servidores",
        "siac-servicos-de-rede-local",
        "siac-servicos-de-rede-corporativa"
      ],
      "subjects": [
        {
          "id": "saep-redes-s14-1",
          "code": "14.1",
          "title": "Fundamentos Web",
          "subtopics": [
            {
              "id": "saep-redes-s14-1-t01",
              "label": "Funcionamento HTTP e HTTPS"
            },
            {
              "id": "saep-redes-s14-1-t02",
              "label": "Requisição e resposta"
            },
            {
              "id": "saep-redes-s14-1-t03",
              "label": "Métodos GET, POST, PUT e DELETE"
            },
            {
              "id": "saep-redes-s14-1-t04",
              "label": "Códigos HTTP"
            },
            {
              "id": "saep-redes-s14-1-t05",
              "label": "Cabeçalhos"
            },
            {
              "id": "saep-redes-s14-1-t06",
              "label": "Cookies e sessões"
            },
            {
              "id": "saep-redes-s14-1-t07",
              "label": "TLS/SSL"
            }
          ]
        },
        {
          "id": "saep-redes-s14-2",
          "code": "14.2",
          "title": "Apache",
          "subtopics": [
            {
              "id": "saep-redes-s14-2-t01",
              "label": "Instalação"
            },
            {
              "id": "saep-redes-s14-2-t02",
              "label": "Inicialização"
            },
            {
              "id": "saep-redes-s14-2-t03",
              "label": "Configuração"
            },
            {
              "id": "saep-redes-s14-2-t04",
              "label": "Virtual Hosts"
            },
            {
              "id": "saep-redes-s14-2-t05",
              "label": "DocumentRoot"
            },
            {
              "id": "saep-redes-s14-2-t06",
              "label": "Diretórios"
            },
            {
              "id": "saep-redes-s14-2-t07",
              "label": "Módulos"
            },
            {
              "id": "saep-redes-s14-2-t08",
              "label": "Logs"
            },
            {
              "id": "saep-redes-s14-2-t09",
              "label": "Permissões"
            }
          ]
        },
        {
          "id": "saep-redes-s14-3",
          "code": "14.3",
          "title": "Publicação de serviços",
          "subtopics": [
            {
              "id": "saep-redes-s14-3-t01",
              "label": "DNS e serviços Web"
            },
            {
              "id": "saep-redes-s14-3-t02",
              "label": "Domínios e subdomínios"
            },
            {
              "id": "saep-redes-s14-3-t03",
              "label": "Certificados digitais"
            },
            {
              "id": "saep-redes-s14-3-t04",
              "label": "HTTPS"
            },
            {
              "id": "saep-redes-s14-3-t05",
              "label": "Proxy reverso"
            },
            {
              "id": "saep-redes-s14-3-t06",
              "label": "Redirecionamentos"
            }
          ]
        },
        {
          "id": "saep-redes-s14-4",
          "code": "14.4",
          "title": "Diagnóstico",
          "subtopics": [
            {
              "id": "saep-redes-s14-4-t01",
              "label": "Erros 4xx e 5xx"
            },
            {
              "id": "saep-redes-s14-4-t02",
              "label": "Portas ocupadas"
            },
            {
              "id": "saep-redes-s14-4-t03",
              "label": "Serviço parado"
            },
            {
              "id": "saep-redes-s14-4-t04",
              "label": "Permissões incorretas"
            },
            {
              "id": "saep-redes-s14-4-t05",
              "label": "Problemas de DNS"
            },
            {
              "id": "saep-redes-s14-4-t06",
              "label": "Problemas de certificados"
            }
          ]
        }
      ],
      "relatedTrackIds": [
        "web",
        "linux",
        "networks"
      ],
      "hasLabSupport": false
    },
    {
      "id": "saep-redes-b15",
      "number": 15,
      "code": "15",
      "title": "Cabeamento estruturado",
      "partId": "part-3",
      "partTitle": "PARTE III — Infraestrutura física e conectividade",
      "siacCompetencyIds": [
        "siac-instalacao-de-redes-soho",
        "siac-instalacao-de-redes-de-computadores",
        "siac-estrutura-fisica-da-rede"
      ],
      "subjects": [
        {
          "id": "saep-redes-s15-1",
          "code": "15.1",
          "title": "Fundamentos",
          "subtopics": [
            {
              "id": "saep-redes-s15-1-t01",
              "label": "Meios de transmissão"
            },
            {
              "id": "saep-redes-s15-1-t02",
              "label": "Par trançado"
            },
            {
              "id": "saep-redes-s15-1-t03",
              "label": "UTP"
            },
            {
              "id": "saep-redes-s15-1-t04",
              "label": "FTP"
            },
            {
              "id": "saep-redes-s15-1-t05",
              "label": "STP"
            },
            {
              "id": "saep-redes-s15-1-t06",
              "label": "S/FTP"
            },
            {
              "id": "saep-redes-s15-1-t07",
              "label": "Blindagem"
            },
            {
              "id": "saep-redes-s15-1-t08",
              "label": "Interferência eletromagnética"
            }
          ]
        },
        {
          "id": "saep-redes-s15-2",
          "code": "15.2",
          "title": "Categorias",
          "subtopics": [
            {
              "id": "saep-redes-s15-2-t01",
              "label": "Cat5e"
            },
            {
              "id": "saep-redes-s15-2-t02",
              "label": "Cat6"
            },
            {
              "id": "saep-redes-s15-2-t03",
              "label": "Cat6A"
            },
            {
              "id": "saep-redes-s15-2-t04",
              "label": "Cat7 e Cat8"
            },
            {
              "id": "saep-redes-s15-2-t05",
              "label": "Frequência"
            },
            {
              "id": "saep-redes-s15-2-t06",
              "label": "Largura de banda"
            },
            {
              "id": "saep-redes-s15-2-t07",
              "label": "Distâncias e limitações"
            },
            {
              "id": "saep-redes-s15-2-t08",
              "label": "Aplicações"
            }
          ]
        },
        {
          "id": "saep-redes-s15-3",
          "code": "15.3",
          "title": "Conectores e componentes",
          "subtopics": [
            {
              "id": "saep-redes-s15-3-t01",
              "label": "RJ45"
            },
            {
              "id": "saep-redes-s15-3-t02",
              "label": "Keystone"
            },
            {
              "id": "saep-redes-s15-3-t03",
              "label": "Patch cord"
            },
            {
              "id": "saep-redes-s15-3-t04",
              "label": "Patch panel"
            },
            {
              "id": "saep-redes-s15-3-t05",
              "label": "Rack"
            },
            {
              "id": "saep-redes-s15-3-t06",
              "label": "Organizador de cabos"
            },
            {
              "id": "saep-redes-s15-3-t07",
              "label": "Tomadas de telecomunicações"
            },
            {
              "id": "saep-redes-s15-3-t08",
              "label": "Espelhos"
            },
            {
              "id": "saep-redes-s15-3-t09",
              "label": "Guias e canaletas"
            }
          ]
        },
        {
          "id": "saep-redes-s15-4",
          "code": "15.4",
          "title": "Padrões de montagem",
          "subtopics": [
            {
              "id": "saep-redes-s15-4-t01",
              "label": "T568A"
            },
            {
              "id": "saep-redes-s15-4-t02",
              "label": "T568B"
            },
            {
              "id": "saep-redes-s15-4-t03",
              "label": "Cabo direto"
            },
            {
              "id": "saep-redes-s15-4-t04",
              "label": "Cabo crossover"
            },
            {
              "id": "saep-redes-s15-4-t05",
              "label": "Pinagem"
            },
            {
              "id": "saep-redes-s15-4-t06",
              "label": "Sequência de cores"
            },
            {
              "id": "saep-redes-s15-4-t07",
              "label": "Crimpagem"
            },
            {
              "id": "saep-redes-s15-4-t08",
              "label": "Decapagem"
            },
            {
              "id": "saep-redes-s15-4-t09",
              "label": "Teste de continuidade"
            }
          ]
        },
        {
          "id": "saep-redes-s15-5",
          "code": "15.5",
          "title": "Normas e instalação",
          "subtopics": [
            {
              "id": "saep-redes-s15-5-t01",
              "label": "ANSI/TIA-568"
            },
            {
              "id": "saep-redes-s15-5-t02",
              "label": "ANSI/TIA-569"
            },
            {
              "id": "saep-redes-s15-5-t03",
              "label": "ANSI/TIA-606"
            },
            {
              "id": "saep-redes-s15-5-t04",
              "label": "ANSI/TIA-607"
            },
            {
              "id": "saep-redes-s15-5-t05",
              "label": "ISO/IEC 11801"
            },
            {
              "id": "saep-redes-s15-5-t06",
              "label": "Organização e identificação"
            },
            {
              "id": "saep-redes-s15-5-t07",
              "label": "Separação entre energia e telecomunicações"
            },
            {
              "id": "saep-redes-s15-5-t08",
              "label": "Aterramento"
            },
            {
              "id": "saep-redes-s15-5-t09",
              "label": "Boas práticas de instalação"
            }
          ]
        },
        {
          "id": "saep-redes-s15-6",
          "code": "15.6",
          "title": "Problemas físicos",
          "subtopics": [
            {
              "id": "saep-redes-s15-6-t01",
              "label": "Atenuação"
            },
            {
              "id": "saep-redes-s15-6-t02",
              "label": "Crosstalk"
            },
            {
              "id": "saep-redes-s15-6-t03",
              "label": "NEXT e FEXT"
            },
            {
              "id": "saep-redes-s15-6-t04",
              "label": "Return Loss"
            },
            {
              "id": "saep-redes-s15-6-t05",
              "label": "Interferência"
            },
            {
              "id": "saep-redes-s15-6-t06",
              "label": "Ruído"
            },
            {
              "id": "saep-redes-s15-6-t07",
              "label": "Raio de curvatura"
            },
            {
              "id": "saep-redes-s15-6-t08",
              "label": "Distância máxima"
            },
            {
              "id": "saep-redes-s15-6-t09",
              "label": "Falhas de conectores"
            }
          ]
        }
      ]
    },
    {
      "id": "saep-redes-b16",
      "number": 16,
      "code": "16",
      "title": "Fibra óptica e redes wireless",
      "partId": "part-3",
      "partTitle": "PARTE III — Infraestrutura física e conectividade",
      "siacCompetencyIds": [
        "siac-instalacao-de-redes-soho",
        "siac-instalacao-de-redes-de-computadores",
        "siac-integracao-de-redes",
        "siac-estrutura-fisica-da-rede"
      ],
      "subjects": [
        {
          "id": "saep-redes-s16-1",
          "code": "16.1",
          "title": "Fibra óptica",
          "subtopics": [
            {
              "id": "saep-redes-s16-1-t01",
              "label": "Princípios de transmissão luminosa"
            },
            {
              "id": "saep-redes-s16-1-t02",
              "label": "Núcleo"
            },
            {
              "id": "saep-redes-s16-1-t03",
              "label": "Casca (Cladding)"
            },
            {
              "id": "saep-redes-s16-1-t04",
              "label": "Revestimento"
            },
            {
              "id": "saep-redes-s16-1-t05",
              "label": "Reflexão interna total"
            },
            {
              "id": "saep-redes-s16-1-t06",
              "label": "Fibra monomodo"
            },
            {
              "id": "saep-redes-s16-1-t07",
              "label": "Fibra multimodo"
            },
            {
              "id": "saep-redes-s16-1-t08",
              "label": "Atenuação"
            },
            {
              "id": "saep-redes-s16-1-t09",
              "label": "Dispersão"
            },
            {
              "id": "saep-redes-s16-1-t10",
              "label": "Comprimentos de onda"
            }
          ]
        },
        {
          "id": "saep-redes-s16-2",
          "code": "16.2",
          "title": "Componentes ópticos",
          "subtopics": [
            {
              "id": "saep-redes-s16-2-t01",
              "label": "Conectores SC, LC, ST e FC"
            },
            {
              "id": "saep-redes-s16-2-t02",
              "label": "Polimentos UPC e APC"
            },
            {
              "id": "saep-redes-s16-2-t03",
              "label": "SFP e SFP+"
            },
            {
              "id": "saep-redes-s16-2-t04",
              "label": "Transceptores ópticos"
            },
            {
              "id": "saep-redes-s16-2-t05",
              "label": "DIO"
            },
            {
              "id": "saep-redes-s16-2-t06",
              "label": "Splitters"
            },
            {
              "id": "saep-redes-s16-2-t07",
              "label": "Emendas"
            },
            {
              "id": "saep-redes-s16-2-t08",
              "label": "Fusão óptica"
            },
            {
              "id": "saep-redes-s16-2-t09",
              "label": "Cordões ópticos"
            }
          ]
        },
        {
          "id": "saep-redes-s16-3",
          "code": "16.3",
          "title": "Testes",
          "subtopics": [
            {
              "id": "saep-redes-s16-3-t01",
              "label": "Power meter"
            },
            {
              "id": "saep-redes-s16-3-t02",
              "label": "Fonte de luz"
            },
            {
              "id": "saep-redes-s16-3-t03",
              "label": "OTDR"
            },
            {
              "id": "saep-redes-s16-3-t04",
              "label": "Medição de potência"
            },
            {
              "id": "saep-redes-s16-3-t05",
              "label": "Orçamento óptico"
            },
            {
              "id": "saep-redes-s16-3-t06",
              "label": "Perdas por conexão"
            },
            {
              "id": "saep-redes-s16-3-t07",
              "label": "Diagnóstico de rompimentos"
            }
          ]
        },
        {
          "id": "saep-redes-s16-4",
          "code": "16.4",
          "title": "Redes wireless",
          "subtopics": [
            {
              "id": "saep-redes-s16-4-t01",
              "label": "IEEE 802.11"
            },
            {
              "id": "saep-redes-s16-4-t02",
              "label": "802.11a/b/g/n/ac/ax/be"
            },
            {
              "id": "saep-redes-s16-4-t03",
              "label": "Bandas 2,4 GHz, 5 GHz e 6 GHz"
            },
            {
              "id": "saep-redes-s16-4-t04",
              "label": "Canais"
            },
            {
              "id": "saep-redes-s16-4-t05",
              "label": "Largura de canal"
            },
            {
              "id": "saep-redes-s16-4-t06",
              "label": "Frequência"
            },
            {
              "id": "saep-redes-s16-4-t07",
              "label": "Interferência"
            },
            {
              "id": "saep-redes-s16-4-t08",
              "label": "Potência de transmissão"
            },
            {
              "id": "saep-redes-s16-4-t09",
              "label": "Cobertura"
            },
            {
              "id": "saep-redes-s16-4-t10",
              "label": "Roaming"
            }
          ]
        },
        {
          "id": "saep-redes-s16-5",
          "code": "16.5",
          "title": "Arquitetura wireless",
          "subtopics": [
            {
              "id": "saep-redes-s16-5-t01",
              "label": "Access Point"
            },
            {
              "id": "saep-redes-s16-5-t02",
              "label": "Controller"
            },
            {
              "id": "saep-redes-s16-5-t03",
              "label": "SSID"
            },
            {
              "id": "saep-redes-s16-5-t04",
              "label": "BSSID"
            },
            {
              "id": "saep-redes-s16-5-t05",
              "label": "Infrastructure Mode"
            },
            {
              "id": "saep-redes-s16-5-t06",
              "label": "Ad Hoc"
            },
            {
              "id": "saep-redes-s16-5-t07",
              "label": "Mesh"
            },
            {
              "id": "saep-redes-s16-5-t08",
              "label": "Repetidores"
            },
            {
              "id": "saep-redes-s16-5-t09",
              "label": "Bridge wireless"
            },
            {
              "id": "saep-redes-s16-5-t10",
              "label": "WDS"
            }
          ]
        },
        {
          "id": "saep-redes-s16-6",
          "code": "16.6",
          "title": "Segurança wireless",
          "subtopics": [
            {
              "id": "saep-redes-s16-6-t01",
              "label": "WEP"
            },
            {
              "id": "saep-redes-s16-6-t02",
              "label": "WPA"
            },
            {
              "id": "saep-redes-s16-6-t03",
              "label": "WPA2"
            },
            {
              "id": "saep-redes-s16-6-t04",
              "label": "WPA3"
            },
            {
              "id": "saep-redes-s16-6-t05",
              "label": "PSK"
            },
            {
              "id": "saep-redes-s16-6-t06",
              "label": "802.1X"
            },
            {
              "id": "saep-redes-s16-6-t07",
              "label": "RADIUS"
            },
            {
              "id": "saep-redes-s16-6-t08",
              "label": "Autenticação e criptografia"
            },
            {
              "id": "saep-redes-s16-6-t09",
              "label": "Redes de convidados"
            },
            {
              "id": "saep-redes-s16-6-t10",
              "label": "Isolamento de clientes"
            }
          ]
        }
      ]
    },
    {
      "id": "saep-redes-b17",
      "number": 17,
      "code": "17",
      "title": "Segurança de redes",
      "partId": "part-4",
      "partTitle": "PARTE IV — Segurança, operação e gerenciamento",
      "siacCompetencyIds": [
        "siac-servicos-de-rede-corporativa",
        "siac-estrutura-logica-da-rede"
      ],
      "subjects": [
        {
          "id": "saep-redes-s17-1",
          "code": "17.1",
          "title": "Fundamentos",
          "subtopics": [
            {
              "id": "saep-redes-s17-1-t01",
              "label": "Confidencialidade"
            },
            {
              "id": "saep-redes-s17-1-t02",
              "label": "Integridade"
            },
            {
              "id": "saep-redes-s17-1-t03",
              "label": "Disponibilidade"
            },
            {
              "id": "saep-redes-s17-1-t04",
              "label": "Autenticidade"
            },
            {
              "id": "saep-redes-s17-1-t05",
              "label": "Não repúdio"
            },
            {
              "id": "saep-redes-s17-1-t06",
              "label": "Ameaça"
            },
            {
              "id": "saep-redes-s17-1-t07",
              "label": "Vulnerabilidade"
            },
            {
              "id": "saep-redes-s17-1-t08",
              "label": "Risco"
            },
            {
              "id": "saep-redes-s17-1-t09",
              "label": "Impacto"
            },
            {
              "id": "saep-redes-s17-1-t10",
              "label": "Superfície de ataque"
            }
          ]
        },
        {
          "id": "saep-redes-s17-2",
          "code": "17.2",
          "title": "Ameaças",
          "subtopics": [
            {
              "id": "saep-redes-s17-2-t01",
              "label": "Vírus"
            },
            {
              "id": "saep-redes-s17-2-t02",
              "label": "Worms"
            },
            {
              "id": "saep-redes-s17-2-t03",
              "label": "Trojans"
            },
            {
              "id": "saep-redes-s17-2-t04",
              "label": "Ransomware"
            },
            {
              "id": "saep-redes-s17-2-t05",
              "label": "Spyware"
            },
            {
              "id": "saep-redes-s17-2-t06",
              "label": "Rootkits"
            },
            {
              "id": "saep-redes-s17-2-t07",
              "label": "Phishing"
            },
            {
              "id": "saep-redes-s17-2-t08",
              "label": "Spoofing"
            },
            {
              "id": "saep-redes-s17-2-t09",
              "label": "Sniffing"
            },
            {
              "id": "saep-redes-s17-2-t10",
              "label": "Man-in-the-Middle"
            },
            {
              "id": "saep-redes-s17-2-t11",
              "label": "DoS e DDoS"
            },
            {
              "id": "saep-redes-s17-2-t12",
              "label": "Brute force"
            },
            {
              "id": "saep-redes-s17-2-t13",
              "label": "Engenharia social"
            }
          ]
        },
        {
          "id": "saep-redes-s17-3",
          "code": "17.3",
          "title": "Proteção",
          "subtopics": [
            {
              "id": "saep-redes-s17-3-t01",
              "label": "Firewall"
            },
            {
              "id": "saep-redes-s17-3-t02",
              "label": "ACL"
            },
            {
              "id": "saep-redes-s17-3-t03",
              "label": "IDS"
            },
            {
              "id": "saep-redes-s17-3-t04",
              "label": "IPS"
            },
            {
              "id": "saep-redes-s17-3-t05",
              "label": "Proxy"
            },
            {
              "id": "saep-redes-s17-3-t06",
              "label": "VPN"
            },
            {
              "id": "saep-redes-s17-3-t07",
              "label": "Segmentação"
            },
            {
              "id": "saep-redes-s17-3-t08",
              "label": "DMZ"
            },
            {
              "id": "saep-redes-s17-3-t09",
              "label": "Port Security"
            },
            {
              "id": "saep-redes-s17-3-t10",
              "label": "NAC"
            },
            {
              "id": "saep-redes-s17-3-t11",
              "label": "Zero Trust"
            },
            {
              "id": "saep-redes-s17-3-t12",
              "label": "Least Privilege"
            }
          ]
        },
        {
          "id": "saep-redes-s17-4",
          "code": "17.4",
          "title": "Criptografia",
          "subtopics": [
            {
              "id": "saep-redes-s17-4-t01",
              "label": "Criptografia simétrica"
            },
            {
              "id": "saep-redes-s17-4-t02",
              "label": "Criptografia assimétrica"
            },
            {
              "id": "saep-redes-s17-4-t03",
              "label": "Hash"
            },
            {
              "id": "saep-redes-s17-4-t04",
              "label": "Salt"
            },
            {
              "id": "saep-redes-s17-4-t05",
              "label": "HMAC"
            },
            {
              "id": "saep-redes-s17-4-t06",
              "label": "Chaves públicas e privadas"
            },
            {
              "id": "saep-redes-s17-4-t07",
              "label": "RSA"
            },
            {
              "id": "saep-redes-s17-4-t08",
              "label": "AES"
            },
            {
              "id": "saep-redes-s17-4-t09",
              "label": "TLS"
            },
            {
              "id": "saep-redes-s17-4-t10",
              "label": "Certificados digitais"
            },
            {
              "id": "saep-redes-s17-4-t11",
              "label": "PKI",
              "tier": "deepening",
              "note": "Margem de aprofundamento técnico prevista na matriz (não implica cobrança obrigatória na prova)."
            },
            {
              "id": "saep-redes-s17-4-t12",
              "label": "Assinaturas digitais"
            }
          ]
        },
        {
          "id": "saep-redes-s17-5",
          "code": "17.5",
          "title": "Controle de acesso",
          "subtopics": [
            {
              "id": "saep-redes-s17-5-t01",
              "label": "Autenticação"
            },
            {
              "id": "saep-redes-s17-5-t02",
              "label": "Autorização"
            },
            {
              "id": "saep-redes-s17-5-t03",
              "label": "Auditoria"
            },
            {
              "id": "saep-redes-s17-5-t04",
              "label": "MFA"
            },
            {
              "id": "saep-redes-s17-5-t05",
              "label": "SSO"
            },
            {
              "id": "saep-redes-s17-5-t06",
              "label": "LDAP"
            },
            {
              "id": "saep-redes-s17-5-t07",
              "label": "RADIUS"
            },
            {
              "id": "saep-redes-s17-5-t08",
              "label": "TACACS+"
            },
            {
              "id": "saep-redes-s17-5-t09",
              "label": "RBAC"
            },
            {
              "id": "saep-redes-s17-5-t10",
              "label": "Controle de privilégios"
            }
          ]
        },
        {
          "id": "saep-redes-s17-6",
          "code": "17.6",
          "title": "Segurança operacional",
          "subtopics": [
            {
              "id": "saep-redes-s17-6-t01",
              "label": "Atualizações"
            },
            {
              "id": "saep-redes-s17-6-t02",
              "label": "Patches"
            },
            {
              "id": "saep-redes-s17-6-t03",
              "label": "Hardening"
            },
            {
              "id": "saep-redes-s17-6-t04",
              "label": "Backup"
            },
            {
              "id": "saep-redes-s17-6-t05",
              "label": "Recuperação"
            },
            {
              "id": "saep-redes-s17-6-t06",
              "label": "Política de senhas"
            },
            {
              "id": "saep-redes-s17-6-t07",
              "label": "Gestão de incidentes"
            },
            {
              "id": "saep-redes-s17-6-t08",
              "label": "Análise de logs"
            },
            {
              "id": "saep-redes-s17-6-t09",
              "label": "Plano de continuidade"
            }
          ]
        }
      ],
      "relatedTrackIds": [
        "networks",
        "linux"
      ],
      "hasLabSupport": true,
      "deepeningTopicsNote": "Inclui PKI como tópico de aprofundamento técnico além do núcleo típico."
    },
    {
      "id": "saep-redes-b18",
      "number": 18,
      "code": "18",
      "title": "Monitoramento e gerenciamento de redes",
      "partId": "part-4",
      "partTitle": "PARTE IV — Segurança, operação e gerenciamento",
      "siacCompetencyIds": [
        "siac-servicos-de-rede-corporativa"
      ],
      "subjects": [
        {
          "id": "saep-redes-s18-1",
          "code": "18.1",
          "title": "Fundamentos",
          "subtopics": [
            {
              "id": "saep-redes-s18-1-t01",
              "label": "Gerenciamento de infraestrutura"
            },
            {
              "id": "saep-redes-s18-1-t02",
              "label": "Disponibilidade"
            },
            {
              "id": "saep-redes-s18-1-t03",
              "label": "Desempenho"
            },
            {
              "id": "saep-redes-s18-1-t04",
              "label": "Capacidade"
            },
            {
              "id": "saep-redes-s18-1-t05",
              "label": "Confiabilidade"
            },
            {
              "id": "saep-redes-s18-1-t06",
              "label": "Indicadores e métricas"
            }
          ]
        },
        {
          "id": "saep-redes-s18-2",
          "code": "18.2",
          "title": "Protocolos e ferramentas",
          "subtopics": [
            {
              "id": "saep-redes-s18-2-t01",
              "label": "SNMP"
            },
            {
              "id": "saep-redes-s18-2-t02",
              "label": "SNMPv1, v2c e v3"
            },
            {
              "id": "saep-redes-s18-2-t03",
              "label": "MIB"
            },
            {
              "id": "saep-redes-s18-2-t04",
              "label": "OID"
            },
            {
              "id": "saep-redes-s18-2-t05",
              "label": "Syslog"
            },
            {
              "id": "saep-redes-s18-2-t06",
              "label": "ICMP"
            },
            {
              "id": "saep-redes-s18-2-t07",
              "label": "NetFlow"
            },
            {
              "id": "saep-redes-s18-2-t08",
              "label": "sFlow"
            },
            {
              "id": "saep-redes-s18-2-t09",
              "label": "IPFIX"
            },
            {
              "id": "saep-redes-s18-2-t10",
              "label": "Telemetria"
            }
          ]
        },
        {
          "id": "saep-redes-s18-3",
          "code": "18.3",
          "title": "Monitoramento",
          "subtopics": [
            {
              "id": "saep-redes-s18-3-t01",
              "label": "CPU"
            },
            {
              "id": "saep-redes-s18-3-t02",
              "label": "Memória"
            },
            {
              "id": "saep-redes-s18-3-t03",
              "label": "Interfaces"
            },
            {
              "id": "saep-redes-s18-3-t04",
              "label": "Tráfego"
            },
            {
              "id": "saep-redes-s18-3-t05",
              "label": "Latência"
            },
            {
              "id": "saep-redes-s18-3-t06",
              "label": "Jitter"
            },
            {
              "id": "saep-redes-s18-3-t07",
              "label": "Perda de pacotes"
            },
            {
              "id": "saep-redes-s18-3-t08",
              "label": "Disponibilidade"
            },
            {
              "id": "saep-redes-s18-3-t09",
              "label": "Temperatura"
            },
            {
              "id": "saep-redes-s18-3-t10",
              "label": "Eventos"
            }
          ]
        },
        {
          "id": "saep-redes-s18-4",
          "code": "18.4",
          "title": "Ferramentas",
          "subtopics": [
            {
              "id": "saep-redes-s18-4-t01",
              "label": "Zabbix"
            },
            {
              "id": "saep-redes-s18-4-t02",
              "label": "Grafana"
            },
            {
              "id": "saep-redes-s18-4-t03",
              "label": "PRTG"
            },
            {
              "id": "saep-redes-s18-4-t04",
              "label": "Nagios"
            },
            {
              "id": "saep-redes-s18-4-t05",
              "label": "Wireshark"
            },
            {
              "id": "saep-redes-s18-4-t06",
              "label": "Analisadores de protocolos"
            },
            {
              "id": "saep-redes-s18-4-t07",
              "label": "Sistemas de alertas"
            }
          ]
        },
        {
          "id": "saep-redes-s18-5",
          "code": "18.5",
          "title": "Gestão",
          "subtopics": [
            {
              "id": "saep-redes-s18-5-t01",
              "label": "Baseline"
            },
            {
              "id": "saep-redes-s18-5-t02",
              "label": "Threshold"
            },
            {
              "id": "saep-redes-s18-5-t03",
              "label": "Alertas"
            },
            {
              "id": "saep-redes-s18-5-t04",
              "label": "Relatórios"
            },
            {
              "id": "saep-redes-s18-5-t05",
              "label": "Inventário"
            },
            {
              "id": "saep-redes-s18-5-t06",
              "label": "Tendências"
            },
            {
              "id": "saep-redes-s18-5-t07",
              "label": "Planejamento de capacidade"
            },
            {
              "id": "saep-redes-s18-5-t08",
              "label": "SLA"
            }
          ]
        }
      ],
      "relatedTrackIds": [
        "networks",
        "linux"
      ],
      "hasLabSupport": false
    },
    {
      "id": "saep-redes-b19",
      "number": 19,
      "code": "19",
      "title": "Troubleshooting e diagnóstico de redes",
      "partId": "part-4",
      "partTitle": "PARTE IV — Segurança, operação e gerenciamento",
      "siacCompetencyIds": [
        "siac-manutencao-preventiva-e-corretiva",
        "siac-diagnostico-preliminar"
      ],
      "subjects": [
        {
          "id": "saep-redes-s19-1",
          "code": "19.1",
          "title": "Metodologia",
          "subtopics": [
            {
              "id": "saep-redes-s19-1-t01",
              "label": "Identificação do problema"
            },
            {
              "id": "saep-redes-s19-1-t02",
              "label": "Coleta de informações"
            },
            {
              "id": "saep-redes-s19-1-t03",
              "label": "Formulação de hipóteses"
            },
            {
              "id": "saep-redes-s19-1-t04",
              "label": "Testes"
            },
            {
              "id": "saep-redes-s19-1-t05",
              "label": "Identificação da causa raiz"
            },
            {
              "id": "saep-redes-s19-1-t06",
              "label": "Implementação da solução"
            },
            {
              "id": "saep-redes-s19-1-t07",
              "label": "Verificação"
            },
            {
              "id": "saep-redes-s19-1-t08",
              "label": "Documentação"
            }
          ]
        },
        {
          "id": "saep-redes-s19-2",
          "code": "19.2",
          "title": "Diagnóstico físico",
          "subtopics": [
            {
              "id": "saep-redes-s19-2-t01",
              "label": "Cabos"
            },
            {
              "id": "saep-redes-s19-2-t02",
              "label": "Conectores"
            },
            {
              "id": "saep-redes-s19-2-t03",
              "label": "Portas"
            },
            {
              "id": "saep-redes-s19-2-t04",
              "label": "LEDs"
            },
            {
              "id": "saep-redes-s19-2-t05",
              "label": "Alimentação"
            },
            {
              "id": "saep-redes-s19-2-t06",
              "label": "Equipamentos"
            },
            {
              "id": "saep-redes-s19-2-t07",
              "label": "Interferência"
            },
            {
              "id": "saep-redes-s19-2-t08",
              "label": "Fibra óptica"
            }
          ]
        },
        {
          "id": "saep-redes-s19-3",
          "code": "19.3",
          "title": "Diagnóstico lógico",
          "subtopics": [
            {
              "id": "saep-redes-s19-3-t01",
              "label": "Endereço IP"
            },
            {
              "id": "saep-redes-s19-3-t02",
              "label": "Máscara"
            },
            {
              "id": "saep-redes-s19-3-t03",
              "label": "Gateway"
            },
            {
              "id": "saep-redes-s19-3-t04",
              "label": "DNS"
            },
            {
              "id": "saep-redes-s19-3-t05",
              "label": "DHCP"
            },
            {
              "id": "saep-redes-s19-3-t06",
              "label": "ARP"
            },
            {
              "id": "saep-redes-s19-3-t07",
              "label": "VLAN"
            },
            {
              "id": "saep-redes-s19-3-t08",
              "label": "STP"
            },
            {
              "id": "saep-redes-s19-3-t09",
              "label": "Routing"
            },
            {
              "id": "saep-redes-s19-3-t10",
              "label": "ACL"
            },
            {
              "id": "saep-redes-s19-3-t11",
              "label": "Firewall"
            }
          ]
        },
        {
          "id": "saep-redes-s19-4",
          "code": "19.4",
          "title": "Ferramentas",
          "subtopics": [
            {
              "id": "saep-redes-s19-4-t01",
              "label": "ping"
            },
            {
              "id": "saep-redes-s19-4-t02",
              "label": "traceroute / tracert"
            },
            {
              "id": "saep-redes-s19-4-t03",
              "label": "ipconfig"
            },
            {
              "id": "saep-redes-s19-4-t04",
              "label": "ip"
            },
            {
              "id": "saep-redes-s19-4-t05",
              "label": "arp"
            },
            {
              "id": "saep-redes-s19-4-t06",
              "label": "route"
            },
            {
              "id": "saep-redes-s19-4-t07",
              "label": "nslookup"
            },
            {
              "id": "saep-redes-s19-4-t08",
              "label": "dig"
            },
            {
              "id": "saep-redes-s19-4-t09",
              "label": "netstat"
            },
            {
              "id": "saep-redes-s19-4-t10",
              "label": "ss"
            },
            {
              "id": "saep-redes-s19-4-t11",
              "label": "tcpdump"
            },
            {
              "id": "saep-redes-s19-4-t12",
              "label": "Wireshark"
            },
            {
              "id": "saep-redes-s19-4-t13",
              "label": "Logs de sistema"
            }
          ]
        },
        {
          "id": "saep-redes-s19-5",
          "code": "19.5",
          "title": "Cenários de falha",
          "subtopics": [
            {
              "id": "saep-redes-s19-5-t01",
              "label": "Sem conectividade"
            },
            {
              "id": "saep-redes-s19-5-t02",
              "label": "Sem acesso à Internet"
            },
            {
              "id": "saep-redes-s19-5-t03",
              "label": "Sem resolução DNS"
            },
            {
              "id": "saep-redes-s19-5-t04",
              "label": "IP duplicado"
            },
            {
              "id": "saep-redes-s19-5-t05",
              "label": "APIPA"
            },
            {
              "id": "saep-redes-s19-5-t06",
              "label": "Gateway incorreto"
            },
            {
              "id": "saep-redes-s19-5-t07",
              "label": "VLAN incompatível"
            },
            {
              "id": "saep-redes-s19-5-t08",
              "label": "Loop de camada 2"
            },
            {
              "id": "saep-redes-s19-5-t09",
              "label": "Rota ausente"
            },
            {
              "id": "saep-redes-s19-5-t10",
              "label": "Serviço indisponível"
            },
            {
              "id": "saep-redes-s19-5-t11",
              "label": "Porta bloqueada"
            },
            {
              "id": "saep-redes-s19-5-t12",
              "label": "Perda de pacotes"
            },
            {
              "id": "saep-redes-s19-5-t13",
              "label": "Latência elevada"
            },
            {
              "id": "saep-redes-s19-5-t14",
              "label": "Problemas de autenticação"
            }
          ]
        }
      ],
      "relatedTrackIds": [
        "networks",
        "linux"
      ],
      "hasLabSupport": true
    },
    {
      "id": "saep-redes-b20",
      "number": 20,
      "code": "20",
      "title": "Projeto, gestão, documentação e normas",
      "partId": "part-4",
      "partTitle": "PARTE IV — Segurança, operação e gerenciamento",
      "siacCompetencyIds": [
        "siac-estudo-das-demandas-do-cliente",
        "siac-estrutura-logica-da-rede"
      ],
      "subjects": [
        {
          "id": "saep-redes-s20-1",
          "code": "20.1",
          "title": "Levantamento de requisitos",
          "subtopics": [
            {
              "id": "saep-redes-s20-1-t01",
              "label": "Identificação das necessidades do cliente"
            },
            {
              "id": "saep-redes-s20-1-t02",
              "label": "Quantidade de usuários"
            },
            {
              "id": "saep-redes-s20-1-t03",
              "label": "Aplicações utilizadas"
            },
            {
              "id": "saep-redes-s20-1-t04",
              "label": "Necessidades de conectividade"
            },
            {
              "id": "saep-redes-s20-1-t05",
              "label": "Requisitos de segurança"
            },
            {
              "id": "saep-redes-s20-1-t06",
              "label": "Requisitos de disponibilidade"
            },
            {
              "id": "saep-redes-s20-1-t07",
              "label": "Expansão futura"
            }
          ]
        },
        {
          "id": "saep-redes-s20-2",
          "code": "20.2",
          "title": "Projeto de redes",
          "subtopics": [
            {
              "id": "saep-redes-s20-2-t01",
              "label": "Topologia física"
            },
            {
              "id": "saep-redes-s20-2-t02",
              "label": "Topologia lógica"
            },
            {
              "id": "saep-redes-s20-2-t03",
              "label": "Dimensionamento"
            },
            {
              "id": "saep-redes-s20-2-t04",
              "label": "Endereçamento"
            },
            {
              "id": "saep-redes-s20-2-t05",
              "label": "VLANs"
            },
            {
              "id": "saep-redes-s20-2-t06",
              "label": "Seleção de equipamentos"
            },
            {
              "id": "saep-redes-s20-2-t07",
              "label": "Meios de transmissão"
            },
            {
              "id": "saep-redes-s20-2-t08",
              "label": "Redundância"
            },
            {
              "id": "saep-redes-s20-2-t09",
              "label": "Escalabilidade"
            },
            {
              "id": "saep-redes-s20-2-t10",
              "label": "Custos"
            }
          ]
        },
        {
          "id": "saep-redes-s20-3",
          "code": "20.3",
          "title": "Documentação",
          "subtopics": [
            {
              "id": "saep-redes-s20-3-t01",
              "label": "Diagramas"
            },
            {
              "id": "saep-redes-s20-3-t02",
              "label": "Inventário"
            },
            {
              "id": "saep-redes-s20-3-t03",
              "label": "Identificação de pontos"
            },
            {
              "id": "saep-redes-s20-3-t04",
              "label": "Plano de endereçamento"
            },
            {
              "id": "saep-redes-s20-3-t05",
              "label": "Mapa de VLANs"
            },
            {
              "id": "saep-redes-s20-3-t06",
              "label": "Registro de configurações"
            },
            {
              "id": "saep-redes-s20-3-t07",
              "label": "Relatórios técnicos"
            },
            {
              "id": "saep-redes-s20-3-t08",
              "label": "Procedimentos"
            },
            {
              "id": "saep-redes-s20-3-t09",
              "label": "Histórico de alterações"
            }
          ]
        },
        {
          "id": "saep-redes-s20-4",
          "code": "20.4",
          "title": "Gestão e qualidade",
          "subtopics": [
            {
              "id": "saep-redes-s20-4-t01",
              "label": "Planejamento"
            },
            {
              "id": "saep-redes-s20-4-t02",
              "label": "Cronograma"
            },
            {
              "id": "saep-redes-s20-4-t03",
              "label": "Orçamento"
            },
            {
              "id": "saep-redes-s20-4-t04",
              "label": "Indicadores"
            },
            {
              "id": "saep-redes-s20-4-t05",
              "label": "SLA"
            },
            {
              "id": "saep-redes-s20-4-t06",
              "label": "Gestão de mudanças"
            },
            {
              "id": "saep-redes-s20-4-t07",
              "label": "Controle de incidentes"
            },
            {
              "id": "saep-redes-s20-4-t08",
              "label": "Gestão de ativos"
            },
            {
              "id": "saep-redes-s20-4-t09",
              "label": "Padronização"
            },
            {
              "id": "saep-redes-s20-4-t10",
              "label": "Melhoria contínua"
            }
          ]
        },
        {
          "id": "saep-redes-s20-5",
          "code": "20.5",
          "title": "Normas e legislação",
          "subtopics": [
            {
              "id": "saep-redes-s20-5-t01",
              "label": "Normas ABNT aplicáveis"
            },
            {
              "id": "saep-redes-s20-5-t02",
              "label": "Normas ANSI/TIA"
            },
            {
              "id": "saep-redes-s20-5-t03",
              "label": "Normas ISO/IEC"
            },
            {
              "id": "saep-redes-s20-5-t04",
              "label": "LGPD"
            },
            {
              "id": "saep-redes-s20-5-t05",
              "label": "Proteção de dados"
            },
            {
              "id": "saep-redes-s20-5-t06",
              "label": "Segurança da informação"
            },
            {
              "id": "saep-redes-s20-5-t07",
              "label": "Responsabilidade técnica"
            },
            {
              "id": "saep-redes-s20-5-t08",
              "label": "Conformidade"
            }
          ]
        }
      ]
    },
    {
      "id": "saep-redes-b21",
      "number": 21,
      "code": "21",
      "title": "Virtualização e cloud computing",
      "partId": "part-4",
      "partTitle": "PARTE IV — Segurança, operação e gerenciamento",
      "siacCompetencyIds": [
        "siac-integracao-de-redes",
        "siac-estrutura-logica-da-rede"
      ],
      "subjects": [
        {
          "id": "saep-redes-s21-1",
          "code": "21.1",
          "title": "Virtualização",
          "subtopics": [
            {
              "id": "saep-redes-s21-1-t01",
              "label": "Conceitos"
            },
            {
              "id": "saep-redes-s21-1-t02",
              "label": "Máquinas virtuais"
            },
            {
              "id": "saep-redes-s21-1-t03",
              "label": "Hypervisor tipo 1"
            },
            {
              "id": "saep-redes-s21-1-t04",
              "label": "Hypervisor tipo 2"
            },
            {
              "id": "saep-redes-s21-1-t05",
              "label": "Virtualização de servidores"
            },
            {
              "id": "saep-redes-s21-1-t06",
              "label": "Virtualização de armazenamento"
            },
            {
              "id": "saep-redes-s21-1-t07",
              "label": "Snapshots"
            },
            {
              "id": "saep-redes-s21-1-t08",
              "label": "Clonagem"
            },
            {
              "id": "saep-redes-s21-1-t09",
              "label": "Migração"
            }
          ]
        },
        {
          "id": "saep-redes-s21-2",
          "code": "21.2",
          "title": "Containers",
          "subtopics": [
            {
              "id": "saep-redes-s21-2-t01",
              "label": "Conceito"
            },
            {
              "id": "saep-redes-s21-2-t02",
              "label": "Docker"
            },
            {
              "id": "saep-redes-s21-2-t03",
              "label": "Imagens"
            },
            {
              "id": "saep-redes-s21-2-t04",
              "label": "Containers"
            },
            {
              "id": "saep-redes-s21-2-t05",
              "label": "Volumes"
            },
            {
              "id": "saep-redes-s21-2-t06",
              "label": "Redes Docker"
            },
            {
              "id": "saep-redes-s21-2-t07",
              "label": "Diferenças entre containers e VMs"
            }
          ]
        },
        {
          "id": "saep-redes-s21-3",
          "code": "21.3",
          "title": "Computação em nuvem",
          "subtopics": [
            {
              "id": "saep-redes-s21-3-t01",
              "label": "IaaS"
            },
            {
              "id": "saep-redes-s21-3-t02",
              "label": "PaaS"
            },
            {
              "id": "saep-redes-s21-3-t03",
              "label": "SaaS"
            },
            {
              "id": "saep-redes-s21-3-t04",
              "label": "Nuvem pública"
            },
            {
              "id": "saep-redes-s21-3-t05",
              "label": "Privada"
            },
            {
              "id": "saep-redes-s21-3-t06",
              "label": "Híbrida"
            },
            {
              "id": "saep-redes-s21-3-t07",
              "label": "Multicloud"
            },
            {
              "id": "saep-redes-s21-3-t08",
              "label": "Escalabilidade"
            },
            {
              "id": "saep-redes-s21-3-t09",
              "label": "Elasticidade"
            },
            {
              "id": "saep-redes-s21-3-t10",
              "label": "Alta disponibilidade"
            }
          ]
        },
        {
          "id": "saep-redes-s21-4",
          "code": "21.4",
          "title": "Redes virtuais",
          "subtopics": [
            {
              "id": "saep-redes-s21-4-t01",
              "label": "vSwitch"
            },
            {
              "id": "saep-redes-s21-4-t02",
              "label": "VLAN virtual"
            },
            {
              "id": "saep-redes-s21-4-t03",
              "label": "VPN"
            },
            {
              "id": "saep-redes-s21-4-t04",
              "label": "SDN"
            },
            {
              "id": "saep-redes-s21-4-t05",
              "label": "NFV"
            },
            {
              "id": "saep-redes-s21-4-t06",
              "label": "Redes overlay"
            },
            {
              "id": "saep-redes-s21-4-t07",
              "label": "VXLAN",
              "tier": "deepening",
              "note": "Margem de aprofundamento técnico prevista na matriz (não implica cobrança obrigatória na prova)."
            },
            {
              "id": "saep-redes-s21-4-t08",
              "label": "Segurança em ambientes virtualizados"
            }
          ]
        }
      ],
      "deepeningTopicsNote": "Inclui VXLAN como tópico de aprofundamento técnico em redes virtuais."
    },
    {
      "id": "saep-redes-b22",
      "number": 22,
      "code": "22",
      "title": "Hardware e manutenção de computadores",
      "partId": "part-5",
      "partTitle": "PARTE V — Complementação técnica",
      "siacCompetencyIds": [
        "siac-instalacao-de-redes-soho",
        "siac-manutencao-preventiva-e-corretiva",
        "siac-diagnostico-preliminar",
        "siac-estrutura-fisica-da-rede"
      ],
      "subjects": [
        {
          "id": "saep-redes-s22-1",
          "code": "22.1",
          "title": "Arquitetura de computadores",
          "subtopics": [
            {
              "id": "saep-redes-s22-1-t01",
              "label": "Processador"
            },
            {
              "id": "saep-redes-s22-1-t02",
              "label": "Memória RAM"
            },
            {
              "id": "saep-redes-s22-1-t03",
              "label": "ROM"
            },
            {
              "id": "saep-redes-s22-1-t04",
              "label": "Cache"
            },
            {
              "id": "saep-redes-s22-1-t05",
              "label": "Placa-mãe"
            },
            {
              "id": "saep-redes-s22-1-t06",
              "label": "Chipset"
            },
            {
              "id": "saep-redes-s22-1-t07",
              "label": "Barramentos"
            },
            {
              "id": "saep-redes-s22-1-t08",
              "label": "BIOS e UEFI"
            },
            {
              "id": "saep-redes-s22-1-t09",
              "label": "CMOS"
            },
            {
              "id": "saep-redes-s22-1-t10",
              "label": "Armazenamento HDD, SSD e NVMe"
            }
          ]
        },
        {
          "id": "saep-redes-s22-2",
          "code": "22.2",
          "title": "Componentes e interfaces",
          "subtopics": [
            {
              "id": "saep-redes-s22-2-t01",
              "label": "PCI Express"
            },
            {
              "id": "saep-redes-s22-2-t02",
              "label": "SATA"
            },
            {
              "id": "saep-redes-s22-2-t03",
              "label": "USB"
            },
            {
              "id": "saep-redes-s22-2-t04",
              "label": "Interfaces Ethernet"
            },
            {
              "id": "saep-redes-s22-2-t05",
              "label": "Adaptadores wireless"
            },
            {
              "id": "saep-redes-s22-2-t06",
              "label": "Placas de expansão"
            },
            {
              "id": "saep-redes-s22-2-t07",
              "label": "Fontes ATX"
            },
            {
              "id": "saep-redes-s22-2-t08",
              "label": "Periféricos"
            }
          ]
        },
        {
          "id": "saep-redes-s22-4",
          "code": "22.4",
          "title": "Proteção elétrica",
          "subtopics": [
            {
              "id": "saep-redes-s22-4-t01",
              "label": "Nobreak"
            },
            {
              "id": "saep-redes-s22-4-t02",
              "label": "UPS"
            },
            {
              "id": "saep-redes-s22-4-t03",
              "label": "Estabilizador e suas limitações"
            },
            {
              "id": "saep-redes-s22-4-t04",
              "label": "Filtros de linha"
            },
            {
              "id": "saep-redes-s22-4-t05",
              "label": "DPS"
            },
            {
              "id": "saep-redes-s22-4-t06",
              "label": "Disjuntores"
            },
            {
              "id": "saep-redes-s22-4-t07",
              "label": "Proteção contra surtos"
            },
            {
              "id": "saep-redes-s22-4-t08",
              "label": "Aterramento adequado"
            }
          ]
        },
        {
          "id": "saep-redes-s22-5",
          "code": "22.5",
          "title": "Manutenção",
          "subtopics": [
            {
              "id": "saep-redes-s22-5-t01",
              "label": "Montagem e desmontagem"
            },
            {
              "id": "saep-redes-s22-5-t02",
              "label": "Diagnóstico de componentes"
            },
            {
              "id": "saep-redes-s22-5-t03",
              "label": "Testes de fonte"
            },
            {
              "id": "saep-redes-s22-5-t04",
              "label": "Memória e armazenamento"
            },
            {
              "id": "saep-redes-s22-5-t05",
              "label": "BIOS/UEFI"
            },
            {
              "id": "saep-redes-s22-5-t06",
              "label": "Atualização de drivers"
            },
            {
              "id": "saep-redes-s22-5-t07",
              "label": "Limpeza e conservação"
            },
            {
              "id": "saep-redes-s22-5-t08",
              "label": "Descarga eletrostática"
            },
            {
              "id": "saep-redes-s22-5-t09",
              "label": "Substituição de componentes"
            }
          ]
        }
      ]
    },
    {
      "id": "saep-redes-b23",
      "number": 23,
      "code": "23",
      "title": "Instalação e implantação de redes SOHO e corporativas",
      "partId": "part-5",
      "partTitle": "PARTE V — Complementação técnica",
      "siacCompetencyIds": [
        "siac-instalacao-de-redes-soho",
        "siac-instalacao-de-redes-de-computadores",
        "siac-estrutura-fisica-da-rede"
      ],
      "subjects": [
        {
          "id": "saep-redes-s23-1",
          "code": "23.1",
          "title": "Planejamento",
          "subtopics": [
            {
              "id": "saep-redes-s23-1-t01",
              "label": "Diferenças entre SOHO e corporativa"
            },
            {
              "id": "saep-redes-s23-1-t02",
              "label": "Levantamento de ambiente"
            },
            {
              "id": "saep-redes-s23-1-t03",
              "label": "Quantidade de usuários"
            },
            {
              "id": "saep-redes-s23-1-t04",
              "label": "Aplicações"
            },
            {
              "id": "saep-redes-s23-1-t05",
              "label": "Cobertura"
            },
            {
              "id": "saep-redes-s23-1-t06",
              "label": "Dimensionamento"
            },
            {
              "id": "saep-redes-s23-1-t07",
              "label": "Orçamento"
            }
          ]
        },
        {
          "id": "saep-redes-s23-2",
          "code": "23.2",
          "title": "Instalação física",
          "subtopics": [
            {
              "id": "saep-redes-s23-2-t01",
              "label": "Racks"
            },
            {
              "id": "saep-redes-s23-2-t02",
              "label": "Switches"
            },
            {
              "id": "saep-redes-s23-2-t03",
              "label": "Roteadores"
            },
            {
              "id": "saep-redes-s23-2-t04",
              "label": "APs"
            },
            {
              "id": "saep-redes-s23-2-t05",
              "label": "Patch panels"
            },
            {
              "id": "saep-redes-s23-2-t06",
              "label": "Cabeamento"
            },
            {
              "id": "saep-redes-s23-2-t07",
              "label": "Fibra"
            },
            {
              "id": "saep-redes-s23-2-t08",
              "label": "Organização"
            },
            {
              "id": "saep-redes-s23-2-t09",
              "label": "Identificação"
            },
            {
              "id": "saep-redes-s23-2-t10",
              "label": "Alimentação elétrica"
            }
          ]
        },
        {
          "id": "saep-redes-s23-3",
          "code": "23.3",
          "title": "Configuração",
          "subtopics": [
            {
              "id": "saep-redes-s23-3-t01",
              "label": "Endereçamento IP"
            },
            {
              "id": "saep-redes-s23-3-t02",
              "label": "DHCP"
            },
            {
              "id": "saep-redes-s23-3-t03",
              "label": "DNS"
            },
            {
              "id": "saep-redes-s23-3-t04",
              "label": "VLAN"
            },
            {
              "id": "saep-redes-s23-3-t05",
              "label": "Trunk"
            },
            {
              "id": "saep-redes-s23-3-t06",
              "label": "Access"
            },
            {
              "id": "saep-redes-s23-3-t07",
              "label": "Roteamento"
            },
            {
              "id": "saep-redes-s23-3-t08",
              "label": "Wi-Fi"
            },
            {
              "id": "saep-redes-s23-3-t09",
              "label": "Segurança"
            },
            {
              "id": "saep-redes-s23-3-t10",
              "label": "Gerenciamento remoto"
            }
          ]
        },
        {
          "id": "saep-redes-s23-4",
          "code": "23.4",
          "title": "Testes e homologação",
          "subtopics": [
            {
              "id": "saep-redes-s23-4-t01",
              "label": "Continuidade"
            },
            {
              "id": "saep-redes-s23-4-t02",
              "label": "Conectividade"
            },
            {
              "id": "saep-redes-s23-4-t03",
              "label": "Velocidade"
            },
            {
              "id": "saep-redes-s23-4-t04",
              "label": "Latência"
            },
            {
              "id": "saep-redes-s23-4-t05",
              "label": "Perda de pacotes"
            },
            {
              "id": "saep-redes-s23-4-t06",
              "label": "Cobertura wireless"
            },
            {
              "id": "saep-redes-s23-4-t07",
              "label": "Comunicação entre VLANs"
            },
            {
              "id": "saep-redes-s23-4-t08",
              "label": "Acesso aos serviços"
            },
            {
              "id": "saep-redes-s23-4-t09",
              "label": "Registro de resultados"
            }
          ]
        },
        {
          "id": "saep-redes-s23-5",
          "code": "23.5",
          "title": "Cenários de implantação",
          "subtopics": [
            {
              "id": "saep-redes-s23-5-t01",
              "label": "Pequeno escritório"
            },
            {
              "id": "saep-redes-s23-5-t02",
              "label": "Empresa com múltiplos departamentos"
            },
            {
              "id": "saep-redes-s23-5-t03",
              "label": "Filiais"
            },
            {
              "id": "saep-redes-s23-5-t04",
              "label": "Redes com servidores locais"
            },
            {
              "id": "saep-redes-s23-5-t05",
              "label": "Redes híbridas"
            },
            {
              "id": "saep-redes-s23-5-t06",
              "label": "Redes com câmeras IP"
            },
            {
              "id": "saep-redes-s23-5-t07",
              "label": "Redes com telefonia IP"
            }
          ]
        }
      ]
    },
    {
      "id": "saep-redes-b24",
      "number": 24,
      "code": "24",
      "title": "Manutenção preventiva, corretiva e testes de redes",
      "partId": "part-5",
      "partTitle": "PARTE V — Complementação técnica",
      "siacCompetencyIds": [
        "siac-manutencao-preventiva-e-corretiva",
        "siac-diagnostico-preliminar",
        "siac-estrutura-fisica-da-rede"
      ],
      "subjects": [
        {
          "id": "saep-redes-s24-1",
          "code": "24.1",
          "title": "Tipos de manutenção",
          "subtopics": [
            {
              "id": "saep-redes-s24-1-t01",
              "label": "Preventiva"
            },
            {
              "id": "saep-redes-s24-1-t02",
              "label": "Corretiva"
            },
            {
              "id": "saep-redes-s24-1-t03",
              "label": "Preditiva"
            },
            {
              "id": "saep-redes-s24-1-t04",
              "label": "Manutenção programada"
            },
            {
              "id": "saep-redes-s24-1-t05",
              "label": "Manutenção emergencial"
            }
          ]
        },
        {
          "id": "saep-redes-s24-2",
          "code": "24.2",
          "title": "Inspeção preventiva",
          "subtopics": [
            {
              "id": "saep-redes-s24-2-t01",
              "label": "Verificação física"
            },
            {
              "id": "saep-redes-s24-2-t02",
              "label": "Limpeza"
            },
            {
              "id": "saep-redes-s24-2-t03",
              "label": "Temperatura"
            },
            {
              "id": "saep-redes-s24-2-t04",
              "label": "Ventilação"
            },
            {
              "id": "saep-redes-s24-2-t05",
              "label": "Alimentação"
            },
            {
              "id": "saep-redes-s24-2-t06",
              "label": "Cabos"
            },
            {
              "id": "saep-redes-s24-2-t07",
              "label": "Conectores"
            },
            {
              "id": "saep-redes-s24-2-t08",
              "label": "Racks"
            },
            {
              "id": "saep-redes-s24-2-t09",
              "label": "Estado dos equipamentos"
            }
          ]
        },
        {
          "id": "saep-redes-s24-3",
          "code": "24.3",
          "title": "Manutenção corretiva",
          "subtopics": [
            {
              "id": "saep-redes-s24-3-t01",
              "label": "Identificação de falhas"
            },
            {
              "id": "saep-redes-s24-3-t02",
              "label": "Isolamento do problema"
            },
            {
              "id": "saep-redes-s24-3-t03",
              "label": "Substituição de componentes"
            },
            {
              "id": "saep-redes-s24-3-t04",
              "label": "Reconfiguração"
            },
            {
              "id": "saep-redes-s24-3-t05",
              "label": "Atualização de firmware"
            },
            {
              "id": "saep-redes-s24-3-t06",
              "label": "Recuperação de serviços"
            },
            {
              "id": "saep-redes-s24-3-t07",
              "label": "Testes posteriores"
            }
          ]
        },
        {
          "id": "saep-redes-s24-4",
          "code": "24.4",
          "title": "Instrumentos",
          "subtopics": [
            {
              "id": "saep-redes-s24-4-t01",
              "label": "Multímetro"
            },
            {
              "id": "saep-redes-s24-4-t02",
              "label": "Testador de cabos"
            },
            {
              "id": "saep-redes-s24-4-t03",
              "label": "Certificador de cabeamento"
            },
            {
              "id": "saep-redes-s24-4-t04",
              "label": "Localizador de cabos"
            },
            {
              "id": "saep-redes-s24-4-t05",
              "label": "Power meter"
            },
            {
              "id": "saep-redes-s24-4-t06",
              "label": "OTDR"
            },
            {
              "id": "saep-redes-s24-4-t07",
              "label": "Ferramentas de crimpagem"
            },
            {
              "id": "saep-redes-s24-4-t08",
              "label": "Ferramentas de fusão óptica"
            }
          ]
        },
        {
          "id": "saep-redes-s24-5",
          "code": "24.5",
          "title": "Procedimentos",
          "subtopics": [
            {
              "id": "saep-redes-s24-5-t01",
              "label": "Backup de configurações"
            },
            {
              "id": "saep-redes-s24-5-t02",
              "label": "Controle de mudanças"
            },
            {
              "id": "saep-redes-s24-5-t03",
              "label": "Plano de manutenção"
            },
            {
              "id": "saep-redes-s24-5-t04",
              "label": "Registro de falhas"
            },
            {
              "id": "saep-redes-s24-5-t05",
              "label": "Ordem de serviço"
            },
            {
              "id": "saep-redes-s24-5-t06",
              "label": "Relatório técnico"
            },
            {
              "id": "saep-redes-s24-5-t07",
              "label": "Validação pós-manutenção"
            }
          ]
        }
      ]
    },
    {
      "id": "saep-redes-b25",
      "number": 25,
      "code": "25",
      "title": "Requisitos, documentação técnica, qualidade, SST e TI verde",
      "partId": "part-5",
      "partTitle": "PARTE V — Complementação técnica",
      "siacCompetencyIds": [
        "siac-estudo-das-demandas-do-cliente"
      ],
      "subjects": [
        {
          "id": "saep-redes-s25-1",
          "code": "25.1",
          "title": "Análise de demandas",
          "subtopics": [
            {
              "id": "saep-redes-s25-1-t01",
              "label": "Entrevista com cliente"
            },
            {
              "id": "saep-redes-s25-1-t02",
              "label": "Identificação de necessidades"
            },
            {
              "id": "saep-redes-s25-1-t03",
              "label": "Requisitos funcionais"
            },
            {
              "id": "saep-redes-s25-1-t04",
              "label": "Requisitos não funcionais"
            },
            {
              "id": "saep-redes-s25-1-t05",
              "label": "Restrições técnicas"
            },
            {
              "id": "saep-redes-s25-1-t06",
              "label": "Dimensionamento"
            },
            {
              "id": "saep-redes-s25-1-t07",
              "label": "Priorização"
            }
          ]
        },
        {
          "id": "saep-redes-s25-2",
          "code": "25.2",
          "title": "Especificação",
          "subtopics": [
            {
              "id": "saep-redes-s25-2-t01",
              "label": "Estrutura física"
            },
            {
              "id": "saep-redes-s25-2-t02",
              "label": "Estrutura lógica"
            },
            {
              "id": "saep-redes-s25-2-t03",
              "label": "Equipamentos"
            },
            {
              "id": "saep-redes-s25-2-t04",
              "label": "Endereçamento"
            },
            {
              "id": "saep-redes-s25-2-t05",
              "label": "Topologia"
            },
            {
              "id": "saep-redes-s25-2-t06",
              "label": "Serviços"
            },
            {
              "id": "saep-redes-s25-2-t07",
              "label": "Segurança"
            },
            {
              "id": "saep-redes-s25-2-t08",
              "label": "Disponibilidade"
            }
          ]
        },
        {
          "id": "saep-redes-s25-3",
          "code": "25.3",
          "title": "Qualidade",
          "subtopics": [
            {
              "id": "saep-redes-s25-3-t01",
              "label": "Indicadores de qualidade"
            },
            {
              "id": "saep-redes-s25-3-t02",
              "label": "Padronização"
            },
            {
              "id": "saep-redes-s25-3-t03",
              "label": "Procedimentos"
            },
            {
              "id": "saep-redes-s25-3-t04",
              "label": "Testes de aceitação"
            },
            {
              "id": "saep-redes-s25-3-t05",
              "label": "Conformidade"
            },
            {
              "id": "saep-redes-s25-3-t06",
              "label": "Satisfação do cliente"
            },
            {
              "id": "saep-redes-s25-3-t07",
              "label": "SLA"
            }
          ]
        },
        {
          "id": "saep-redes-s25-4",
          "code": "25.4",
          "title": "Saúde e segurança no trabalho",
          "subtopics": [
            {
              "id": "saep-redes-s25-4-t01",
              "label": "Identificação de riscos"
            },
            {
              "id": "saep-redes-s25-4-t02",
              "label": "EPI"
            },
            {
              "id": "saep-redes-s25-4-t03",
              "label": "EPC"
            },
            {
              "id": "saep-redes-s25-4-t04",
              "label": "Ergonomia"
            },
            {
              "id": "saep-redes-s25-4-t05",
              "label": "Trabalho em altura"
            },
            {
              "id": "saep-redes-s25-4-t06",
              "label": "Segurança elétrica"
            },
            {
              "id": "saep-redes-s25-4-t07",
              "label": "Organização do ambiente"
            },
            {
              "id": "saep-redes-s25-4-t08",
              "label": "NR-10"
            },
            {
              "id": "saep-redes-s25-4-t09",
              "label": "NR-35 quando aplicável"
            },
            {
              "id": "saep-redes-s25-4-t10",
              "label": "Descarte seguro de materiais"
            }
          ]
        },
        {
          "id": "saep-redes-s25-5",
          "code": "25.5",
          "title": "TI verde",
          "subtopics": [
            {
              "id": "saep-redes-s25-5-t01",
              "label": "Eficiência energética"
            },
            {
              "id": "saep-redes-s25-5-t02",
              "label": "Gerenciamento de energia"
            },
            {
              "id": "saep-redes-s25-5-t03",
              "label": "Descarte de equipamentos"
            },
            {
              "id": "saep-redes-s25-5-t04",
              "label": "Resíduos eletrônicos"
            },
            {
              "id": "saep-redes-s25-5-t05",
              "label": "Reutilização"
            },
            {
              "id": "saep-redes-s25-5-t06",
              "label": "Reciclagem"
            },
            {
              "id": "saep-redes-s25-5-t07",
              "label": "Sustentabilidade"
            },
            {
              "id": "saep-redes-s25-5-t08",
              "label": "Consumo consciente"
            }
          ]
        }
      ]
    },
    {
      "id": "saep-redes-b26",
      "number": 26,
      "code": "26",
      "title": "Redes convergentes, VoIP e Internet das Coisas",
      "partId": "part-5",
      "partTitle": "PARTE V — Complementação técnica",
      "siacCompetencyIds": [
        "siac-integracao-de-redes"
      ],
      "subjects": [
        {
          "id": "saep-redes-s26-1",
          "code": "26.1",
          "title": "Redes convergentes",
          "subtopics": [
            {
              "id": "saep-redes-s26-1-t01",
              "label": "Integração de voz, vídeo e dados"
            },
            {
              "id": "saep-redes-s26-1-t02",
              "label": "Convergência IP"
            },
            {
              "id": "saep-redes-s26-1-t03",
              "label": "Infraestrutura compartilhada"
            },
            {
              "id": "saep-redes-s26-1-t04",
              "label": "Redes multisserviço"
            },
            {
              "id": "saep-redes-s26-1-t05",
              "label": "Aplicações multimídia"
            }
          ]
        },
        {
          "id": "saep-redes-s26-2",
          "code": "26.2",
          "title": "VoIP",
          "subtopics": [
            {
              "id": "saep-redes-s26-2-t01",
              "label": "Telefonia IP"
            },
            {
              "id": "saep-redes-s26-2-t02",
              "label": "SIP"
            },
            {
              "id": "saep-redes-s26-2-t03",
              "label": "RTP"
            },
            {
              "id": "saep-redes-s26-2-t04",
              "label": "RTCP"
            },
            {
              "id": "saep-redes-s26-2-t05",
              "label": "Codecs"
            },
            {
              "id": "saep-redes-s26-2-t06",
              "label": "Gateways VoIP"
            },
            {
              "id": "saep-redes-s26-2-t07",
              "label": "IP Phones"
            },
            {
              "id": "saep-redes-s26-2-t08",
              "label": "Softphones"
            },
            {
              "id": "saep-redes-s26-2-t09",
              "label": "PBX IP"
            }
          ]
        },
        {
          "id": "saep-redes-s26-3",
          "code": "26.3",
          "title": "Qualidade de serviço",
          "subtopics": [
            {
              "id": "saep-redes-s26-3-t01",
              "label": "QoS"
            },
            {
              "id": "saep-redes-s26-3-t02",
              "label": "Priorização"
            },
            {
              "id": "saep-redes-s26-3-t03",
              "label": "DSCP"
            },
            {
              "id": "saep-redes-s26-3-t04",
              "label": "CoS"
            },
            {
              "id": "saep-redes-s26-3-t05",
              "label": "Filas"
            },
            {
              "id": "saep-redes-s26-3-t06",
              "label": "Traffic shaping"
            },
            {
              "id": "saep-redes-s26-3-t07",
              "label": "Policing"
            },
            {
              "id": "saep-redes-s26-3-t08",
              "label": "Latência"
            },
            {
              "id": "saep-redes-s26-3-t09",
              "label": "Jitter"
            },
            {
              "id": "saep-redes-s26-3-t10",
              "label": "Perda de pacotes"
            }
          ]
        },
        {
          "id": "saep-redes-s26-4",
          "code": "26.4",
          "title": "Vídeo e vigilância",
          "subtopics": [
            {
              "id": "saep-redes-s26-4-t01",
              "label": "Câmeras IP"
            },
            {
              "id": "saep-redes-s26-4-t02",
              "label": "NVR"
            },
            {
              "id": "saep-redes-s26-4-t03",
              "label": "RTSP"
            },
            {
              "id": "saep-redes-s26-4-t04",
              "label": "ONVIF"
            },
            {
              "id": "saep-redes-s26-4-t05",
              "label": "Multicast"
            },
            {
              "id": "saep-redes-s26-4-t06",
              "label": "Streaming"
            },
            {
              "id": "saep-redes-s26-4-t07",
              "label": "Dimensionamento de banda"
            },
            {
              "id": "saep-redes-s26-4-t08",
              "label": "Armazenamento de vídeo"
            },
            {
              "id": "saep-redes-s26-4-t09",
              "label": "Segurança de câmeras"
            }
          ]
        },
        {
          "id": "saep-redes-s26-5",
          "code": "26.5",
          "title": "Internet das Coisas",
          "subtopics": [
            {
              "id": "saep-redes-s26-5-t01",
              "label": "Conceitos de IoT"
            },
            {
              "id": "saep-redes-s26-5-t02",
              "label": "Sensores"
            },
            {
              "id": "saep-redes-s26-5-t03",
              "label": "Atuadores"
            },
            {
              "id": "saep-redes-s26-5-t04",
              "label": "Gateways"
            },
            {
              "id": "saep-redes-s26-5-t05",
              "label": "MQTT"
            },
            {
              "id": "saep-redes-s26-5-t06",
              "label": "CoAP"
            },
            {
              "id": "saep-redes-s26-5-t07",
              "label": "HTTP"
            },
            {
              "id": "saep-redes-s26-5-t08",
              "label": "Zigbee"
            },
            {
              "id": "saep-redes-s26-5-t09",
              "label": "Bluetooth Low Energy"
            },
            {
              "id": "saep-redes-s26-5-t10",
              "label": "LoRaWAN"
            },
            {
              "id": "saep-redes-s26-5-t11",
              "label": "Integração com redes IP"
            }
          ]
        },
        {
          "id": "saep-redes-s26-6",
          "code": "26.6",
          "title": "Segurança e gerenciamento IoT",
          "subtopics": [
            {
              "id": "saep-redes-s26-6-t01",
              "label": "Autenticação"
            },
            {
              "id": "saep-redes-s26-6-t02",
              "label": "Criptografia"
            },
            {
              "id": "saep-redes-s26-6-t03",
              "label": "Segmentação"
            },
            {
              "id": "saep-redes-s26-6-t04",
              "label": "Atualizações"
            },
            {
              "id": "saep-redes-s26-6-t05",
              "label": "Firmware"
            },
            {
              "id": "saep-redes-s26-6-t06",
              "label": "Gerenciamento de dispositivos"
            },
            {
              "id": "saep-redes-s26-6-t07",
              "label": "Privacidade"
            },
            {
              "id": "saep-redes-s26-6-t08",
              "label": "Riscos de dispositivos conectados"
            }
          ]
        }
      ]
    }
  ],
  "siacCompetencies": [
    {
      "id": "siac-instalacao-de-redes-soho",
      "title": "Instalação de redes SOHO",
      "blockNumbers": [
        15,
        16,
        22,
        23
      ],
      "blockIds": [
        "saep-redes-b15",
        "saep-redes-b16",
        "saep-redes-b22",
        "saep-redes-b23"
      ],
      "mappingNote": "Correspondência temática de preparo (não constitui associação oficial publicada pelo SIAC)."
    },
    {
      "id": "siac-instalacao-de-redes-de-computadores",
      "title": "Instalação de redes de computadores",
      "blockNumbers": [
        1,
        2,
        3,
        4,
        5,
        6,
        7,
        8,
        9,
        15,
        16,
        23
      ],
      "blockIds": [
        "saep-redes-b01",
        "saep-redes-b02",
        "saep-redes-b03",
        "saep-redes-b04",
        "saep-redes-b05",
        "saep-redes-b06",
        "saep-redes-b07",
        "saep-redes-b08",
        "saep-redes-b09",
        "saep-redes-b15",
        "saep-redes-b16",
        "saep-redes-b23"
      ],
      "mappingNote": "Correspondência temática de preparo (não constitui associação oficial publicada pelo SIAC)."
    },
    {
      "id": "siac-manutencao-preventiva-e-corretiva",
      "title": "Manutenção preventiva e corretiva",
      "blockNumbers": [
        19,
        22,
        24
      ],
      "blockIds": [
        "saep-redes-b19",
        "saep-redes-b22",
        "saep-redes-b24"
      ],
      "mappingNote": "Correspondência temática de preparo (não constitui associação oficial publicada pelo SIAC)."
    },
    {
      "id": "siac-configuracao-de-servidores",
      "title": "Configuração de servidores",
      "blockNumbers": [
        10,
        11,
        12,
        13,
        14
      ],
      "blockIds": [
        "saep-redes-b10",
        "saep-redes-b11",
        "saep-redes-b12",
        "saep-redes-b13",
        "saep-redes-b14"
      ],
      "mappingNote": "Correspondência temática de preparo (não constitui associação oficial publicada pelo SIAC)."
    },
    {
      "id": "siac-servicos-de-rede-local",
      "title": "Serviços de rede local",
      "blockNumbers": [
        7,
        9,
        10,
        11,
        12,
        13,
        14
      ],
      "blockIds": [
        "saep-redes-b07",
        "saep-redes-b09",
        "saep-redes-b10",
        "saep-redes-b11",
        "saep-redes-b12",
        "saep-redes-b13",
        "saep-redes-b14"
      ],
      "mappingNote": "Correspondência temática de preparo (não constitui associação oficial publicada pelo SIAC)."
    },
    {
      "id": "siac-servicos-de-rede-corporativa",
      "title": "Serviços de rede corporativa",
      "blockNumbers": [
        7,
        8,
        9,
        10,
        11,
        12,
        13,
        14,
        17,
        18
      ],
      "blockIds": [
        "saep-redes-b07",
        "saep-redes-b08",
        "saep-redes-b09",
        "saep-redes-b10",
        "saep-redes-b11",
        "saep-redes-b12",
        "saep-redes-b13",
        "saep-redes-b14",
        "saep-redes-b17",
        "saep-redes-b18"
      ],
      "mappingNote": "Correspondência temática de preparo (não constitui associação oficial publicada pelo SIAC)."
    },
    {
      "id": "siac-integracao-de-redes",
      "title": "Integração de redes",
      "blockNumbers": [
        5,
        6,
        7,
        8,
        9,
        16,
        21,
        26
      ],
      "blockIds": [
        "saep-redes-b05",
        "saep-redes-b06",
        "saep-redes-b07",
        "saep-redes-b08",
        "saep-redes-b09",
        "saep-redes-b16",
        "saep-redes-b21",
        "saep-redes-b26"
      ],
      "mappingNote": "Correspondência temática de preparo (não constitui associação oficial publicada pelo SIAC)."
    },
    {
      "id": "siac-estudo-das-demandas-do-cliente",
      "title": "Estudo das demandas do cliente",
      "blockNumbers": [
        20,
        25
      ],
      "blockIds": [
        "saep-redes-b20",
        "saep-redes-b25"
      ],
      "mappingNote": "Correspondência temática de preparo (não constitui associação oficial publicada pelo SIAC)."
    },
    {
      "id": "siac-diagnostico-preliminar",
      "title": "Diagnóstico preliminar",
      "blockNumbers": [
        19,
        22,
        24
      ],
      "blockIds": [
        "saep-redes-b19",
        "saep-redes-b22",
        "saep-redes-b24"
      ],
      "mappingNote": "Correspondência temática de preparo (não constitui associação oficial publicada pelo SIAC)."
    },
    {
      "id": "siac-estrutura-fisica-da-rede",
      "title": "Estrutura física da rede",
      "blockNumbers": [
        15,
        16,
        22,
        23,
        24
      ],
      "blockIds": [
        "saep-redes-b15",
        "saep-redes-b16",
        "saep-redes-b22",
        "saep-redes-b23",
        "saep-redes-b24"
      ],
      "mappingNote": "Correspondência temática de preparo (não constitui associação oficial publicada pelo SIAC)."
    },
    {
      "id": "siac-estrutura-logica-da-rede",
      "title": "Estrutura lógica da rede",
      "blockNumbers": [
        4,
        5,
        6,
        7,
        8,
        9,
        10,
        17,
        20,
        21
      ],
      "blockIds": [
        "saep-redes-b04",
        "saep-redes-b05",
        "saep-redes-b06",
        "saep-redes-b07",
        "saep-redes-b08",
        "saep-redes-b09",
        "saep-redes-b10",
        "saep-redes-b17",
        "saep-redes-b20",
        "saep-redes-b21"
      ],
      "mappingNote": "Correspondência temática de preparo (não constitui associação oficial publicada pelo SIAC)."
    }
  ],
  "studyDimensions": [
    {
      "id": "dim-fundamentacao",
      "order": 1,
      "title": "Fundamentação",
      "description": "Explicação dos conceitos, terminologia e funcionamento."
    },
    {
      "id": "dim-aprofundamento",
      "order": 2,
      "title": "Aprofundamento",
      "description": "Detalhes técnicos, padrões, protocolos e exceções."
    },
    {
      "id": "dim-aplicacao",
      "order": 3,
      "title": "Aplicação",
      "description": "Exemplos reais de utilização."
    },
    {
      "id": "dim-configuracao",
      "order": 4,
      "title": "Configuração",
      "description": "Comandos, procedimentos e parâmetros, quando aplicáveis."
    },
    {
      "id": "dim-diagnostico",
      "order": 5,
      "title": "Diagnóstico",
      "description": "Identificação de erros e resolução de problemas."
    },
    {
      "id": "dim-normas",
      "order": 6,
      "title": "Normas e boas práticas",
      "description": "Padrões técnicos e segurança."
    },
    {
      "id": "dim-questoes",
      "order": 7,
      "title": "Questões",
      "description": "Exercícios conceituais, interpretativos e situacionais."
    },
    {
      "id": "dim-revisao",
      "order": 8,
      "title": "Revisão",
      "description": "Flashcards e recuperação de conhecimentos."
    }
  ],
  "references": [
    {
      "id": "ref-mec",
      "title": "MEC — Catálogo Nacional de Cursos Técnicos",
      "url": "https://www.gov.br/mec/pt-br"
    },
    {
      "id": "ref-normas",
      "title": "Consulta de normas técnicas",
      "url": "https://www.gov.br/pt-br/servicos/consultar-normas-tecnicas"
    },
    {
      "id": "ref-rfc",
      "title": "RFC Editor — padrões e protocolos da Internet",
      "url": "https://www.rfc-editor.org/"
    },
    {
      "id": "ref-cisco",
      "title": "Cisco — documentação técnica de redes",
      "url": "https://www.cisco.com/c/en/us/support/index.html"
    },
    {
      "id": "ref-kernel",
      "title": "Linux Kernel Documentation",
      "url": "https://www.kernel.org/doc/"
    },
    {
      "id": "ref-mslearn",
      "title": "Microsoft Learn",
      "url": "https://learn.microsoft.com/pt-br/"
    }
  ]
};
