import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AerolineaAeropuertoService } from '../aeropuerto-aerolinea/aeropuerto-aerolinea.service';
import { AerolineaEntity } from '../aerolinea/aerolinea.entity/aerolinea.entity';
import { AeropuertoEntity } from '../aeropuerto/aeropuerto.entity/aeropuerto.entity';
import { BusinessLogicException, BusinessError } from '../shared/errors/business-errors';
import { faker } from '@faker-js/faker';

describe('AerolineaAeropuertoService', () => {
  let service: AerolineaAeropuertoService;
  let mockAerolineaRepository: jest.Mocked<Repository<AerolineaEntity>>;
  let mockAeropuertoRepository: jest.Mocked<Repository<AeropuertoEntity>>;

  const aerolineaMock: AerolineaEntity = {
    id: faker.string.uuid(),
    nombre: faker.company.name(),
    descripcion: faker.lorem.sentence(),
    fechaFundacion: faker.date.past(),
    paginaWeb: faker.internet.url(),
    aeropuertos: []
  };

  const aeropuertoMock: AeropuertoEntity = {
    id: faker.string.uuid(),
    nombre: `Aeropuerto ${faker.company.name()}`,
    codigo: faker.string.alpha({ length: 3, casing: 'upper' }),
    pais: faker.location.country(),
    ciudad: faker.location.city(),
    aerolineas: []
  };

  const aeropuertosList = [
    { ...aeropuertoMock, id: faker.string.uuid() },
    { ...aeropuertoMock, id: faker.string.uuid() },
    { ...aeropuertoMock, id: faker.string.uuid() }
  ];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AerolineaAeropuertoService,
        {
          provide: getRepositoryToken(AerolineaEntity),
          useValue: {
            findOne: jest.fn(),
            save: jest.fn(),
            clear: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(AeropuertoEntity),
          useValue: {
            findOne: jest.fn(),
            save: jest.fn(),
            clear: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<AerolineaAeropuertoService>(AerolineaAeropuertoService);
    mockAerolineaRepository = module.get<Repository<AerolineaEntity>>(
      getRepositoryToken(AerolineaEntity),
    ) as jest.Mocked<Repository<AerolineaEntity>>;
    mockAeropuertoRepository = module.get<Repository<AeropuertoEntity>>(
      getRepositoryToken(AeropuertoEntity),
    ) as jest.Mocked<Repository<AeropuertoEntity>>;

    mockAerolineaRepository.findOne.mockImplementation((options: any) => {
      if (options.where.id === aerolineaMock.id) {
        return Promise.resolve({ 
          ...aerolineaMock, 
          aeropuertos: [aeropuertosList[0]] 
        });
      }
      return Promise.resolve(null);
    });

    mockAeropuertoRepository.findOne.mockImplementation((options: any) => {
      const found = aeropuertosList.find(a => a.id === options.where.id);
      return Promise.resolve(found || null);
    });

    mockAerolineaRepository.save.mockImplementation((aerolinea: AerolineaEntity) => {
      return Promise.resolve(aerolinea);
    });
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('addAirportToAirline', () => {
    it('should add an airport to an airline', async () => {
      const aeropuerto = aeropuertosList[1];
      const aerolineaWithAirports = { 
        ...aerolineaMock, 
        aeropuertos: [aeropuertosList[0]]
      };

      mockAerolineaRepository.findOne.mockResolvedValueOnce(aerolineaWithAirports);
      mockAerolineaRepository.save.mockResolvedValueOnce({
        ...aerolineaWithAirports,
        aeropuertos: [...aerolineaWithAirports.aeropuertos, aeropuerto]
      });

      const updatedAerolinea = await service.addAirportToAirline(aerolineaMock.id, aeropuerto.id);

      expect(updatedAerolinea.aeropuertos.length).toBe(2);
      expect(updatedAerolinea.aeropuertos).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ id: aeropuerto.id }),
        ])
      );
    });

    it('should throw an exception when airport is not found', async () => {
      const invalidId = faker.string.uuid();
      mockAeropuertoRepository.findOne.mockResolvedValueOnce(null);

      await expect(service.addAirportToAirline(aerolineaMock.id, invalidId))
        .rejects.toThrowError(BusinessLogicException);
      await expect(service.addAirportToAirline(aerolineaMock.id, invalidId))
        .rejects.toHaveProperty('message', `Aeropuerto con id  ${invalidId} no existe`);
    });

    it('should throw an exception when airline is not found', async () => {
      const invalidId = faker.string.uuid();
      mockAerolineaRepository.findOne.mockResolvedValueOnce(null);

      await expect(service.addAirportToAirline(invalidId, aeropuertosList[0].id))
        .rejects.toThrowError(BusinessLogicException);
      await expect(service.addAirportToAirline(invalidId, aeropuertosList[0].id))
        .rejects.toHaveProperty('message', `Aerolinea con id  ${invalidId} no existe`);
    });
  });

  describe('findAirportsFromAirline', () => {
    it('should return airports associated with an airline', async () => {
      const aerolineaWithAirports = { 
        ...aerolineaMock, 
        aeropuertos: [aeropuertosList[0]] 
      };
      mockAerolineaRepository.findOne.mockResolvedValueOnce(aerolineaWithAirports);

      const result = await service.findAirportsFromAirline(aerolineaMock.id);
      
      expect(result.length).toBe(1);
      expect(result[0].id).toBe(aeropuertosList[0].id);
    });

    it('should throw an exception when airline is not found', async () => {
      const invalidId = faker.string.uuid();
      mockAerolineaRepository.findOne.mockResolvedValueOnce(null);

      await expect(service.findAirportsFromAirline(invalidId))
        .rejects.toThrowError(BusinessLogicException);
      await expect(service.findAirportsFromAirline(invalidId))
        .rejects.toHaveProperty('message', `Aerolinea con id  ${invalidId} no existe`);
    });
  });

  describe('findAirportFromAirline', () => {
    it('should return a specific airport from an airline', async () => {
      const aerolineaWithAirports = { 
        ...aerolineaMock, 
        aeropuertos: [aeropuertosList[0]] 
      };
      mockAerolineaRepository.findOne.mockResolvedValueOnce(aerolineaWithAirports);

      const result = await service.findAirportFromAirline(aerolineaMock.id, aeropuertosList[0].id);
      expect(result.id).toBe(aeropuertosList[0].id);
    });

    it('should throw an exception when airline is not found', async () => {
      const invalidId = faker.string.uuid();
      mockAerolineaRepository.findOne.mockResolvedValueOnce(null);

      await expect(service.findAirportFromAirline(invalidId, aeropuertosList[0].id))
        .rejects.toThrowError(BusinessLogicException);
      await expect(service.findAirportFromAirline(invalidId, aeropuertosList[0].id))
        .rejects.toHaveProperty('message', `Aerolinea con id  ${invalidId} no existe`);
    });

    it('should throw an exception when airport is not found', async () => {
      const invalidId = faker.string.uuid();
      mockAeropuertoRepository.findOne.mockResolvedValueOnce(null);

      await expect(service.findAirportFromAirline(aerolineaMock.id, invalidId))
        .rejects.toThrowError(BusinessLogicException);
      await expect(service.findAirportFromAirline(aerolineaMock.id, invalidId))
        .rejects.toHaveProperty('message', `Aeropuerto con id  ${invalidId} no existe`);
    });

    it('should throw an exception when airport is not associated with airline', async () => {
      const aerolineaWithAirports = { 
        ...aerolineaMock, 
        aeropuertos: [aeropuertosList[0]] 
      };
      mockAerolineaRepository.findOne.mockResolvedValueOnce(aerolineaWithAirports);

      await expect(service.findAirportFromAirline(aerolineaMock.id, aeropuertosList[2].id))
        .rejects.toThrowError(BusinessLogicException);
      await expect(service.findAirportFromAirline(aerolineaMock.id, aeropuertosList[2].id))
        .rejects.toHaveProperty('message', `Aeropuerto con id  ${aerolineaMock.id} no está asociado a la aerolinea`);
    });
  });

  describe('updateAirportsFromAirline', () => {
    it('should update airports from an airline', async () => {
      const updatedAeropuertos = [aeropuertosList[1], aeropuertosList[2]];
      const aerolineaWithAirports = { 
        ...aerolineaMock, 
        aeropuertos: updatedAeropuertos 
      };
      
      mockAerolineaRepository.findOne.mockResolvedValueOnce(aerolineaMock);
      mockAerolineaRepository.save.mockResolvedValueOnce(aerolineaWithAirports);

      const result = await service.updateAirportsFromAirline(aerolineaMock.id, updatedAeropuertos);

      expect(result.aeropuertos.length).toBe(2);
      expect(result.aeropuertos).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ id: aeropuertosList[1].id }),
          expect.objectContaining({ id: aeropuertosList[2].id }),
        ])
      );
    });

    it('should throw an exception when airline is not found', async () => {
      const invalidId = faker.string.uuid();
      mockAerolineaRepository.findOne.mockResolvedValueOnce(null);

      await expect(service.updateAirportsFromAirline(invalidId, [aeropuertosList[0]]))
        .rejects.toThrowError(BusinessLogicException);
      await expect(service.updateAirportsFromAirline(invalidId, [aeropuertosList[0]]))
        .rejects.toHaveProperty('message', `Aerolinea con id  ${invalidId} no existe`);
    });

    it('should throw an exception when any airport is not found', async () => {
      const invalidAeropuerto = { ...aeropuertosList[0], id: faker.string.uuid() };
      mockAeropuertoRepository.findOne.mockResolvedValueOnce(null);

      await expect(service.updateAirportsFromAirline(aerolineaMock.id, [invalidAeropuerto]))
        .rejects.toThrowError(BusinessLogicException);
      await expect(service.updateAirportsFromAirline(aerolineaMock.id, [invalidAeropuerto]))
        .rejects.toHaveProperty('message', `Aeropuerto con id ${invalidAeropuerto.id} no existe`);
    });
  });

  describe('deleteAirportFromAirline', () => {
    it('should delete an airport from an airline', async () => {
      const aerolineaWithAirports = { 
        ...aerolineaMock, 
        aeropuertos: [aeropuertosList[0]] 
      };
      
      mockAerolineaRepository.findOne.mockResolvedValueOnce(aerolineaWithAirports);
      mockAerolineaRepository.save.mockImplementation((aerolinea: AerolineaEntity) => {
        return Promise.resolve({
          ...aerolinea,
          aeropuertos: []
        });
      });

      await service.deleteAirportFromAirline(aerolineaMock.id, aeropuertosList[0].id);

      expect(mockAerolineaRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({
          aeropuertos: expect.not.arrayContaining([
            expect.objectContaining({ id: aeropuertosList[0].id })
          ])
        })
      );
    });

    it('should throw an exception when airline is not found', async () => {
      const invalidId = faker.string.uuid();
      mockAerolineaRepository.findOne.mockResolvedValueOnce(null);

      await expect(service.deleteAirportFromAirline(invalidId, aeropuertosList[0].id))
        .rejects.toThrowError(BusinessLogicException);
      await expect(service.deleteAirportFromAirline(invalidId, aeropuertosList[0].id))
        .rejects.toHaveProperty('message', `Aerolinea con id  ${aeropuertosList[0].id} no existe`);
    });

    it('should throw an exception when airport is not found', async () => {
      const invalidId = faker.string.uuid();
      mockAeropuertoRepository.findOne.mockResolvedValueOnce(null);

      await expect(service.deleteAirportFromAirline(aerolineaMock.id, invalidId))
        .rejects.toThrowError(BusinessLogicException);
      await expect(service.deleteAirportFromAirline(aerolineaMock.id, invalidId))
        .rejects.toHaveProperty('message', `Aeropuerto con id  ${invalidId} no existe`);
    });

    it('should throw an exception when airport is not associated with airline', async () => {
      const aerolineaWithAirports = { 
        ...aerolineaMock, 
        aeropuertos: [aeropuertosList[0]] 
      };
      mockAerolineaRepository.findOne.mockResolvedValueOnce(aerolineaWithAirports);

      await expect(service.deleteAirportFromAirline(aerolineaMock.id, aeropuertosList[2].id))
        .rejects.toThrowError(BusinessLogicException);
      await expect(service.deleteAirportFromAirline(aerolineaMock.id, aeropuertosList[2].id))
        .rejects.toHaveProperty('message', `Aeropuerto con id  ${aerolineaMock.id} no está asociado a la aerolinea`);
    });
  });
});